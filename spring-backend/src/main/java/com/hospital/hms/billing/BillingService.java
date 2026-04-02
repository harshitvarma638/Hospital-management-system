package com.hospital.hms.billing;

import com.hospital.hms.common.ApiException;
import com.hospital.hms.common.IdGenerator;
import com.hospital.hms.common.ResponseMapper;
import com.hospital.hms.model.Bill;
import com.hospital.hms.model.BillItem;
import com.hospital.hms.model.BillStatus;
import com.hospital.hms.model.Patient;
import com.hospital.hms.repository.BillItemRepository;
import com.hospital.hms.repository.BillRepository;
import com.hospital.hms.repository.PatientRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BillingService {

    private final BillRepository billRepository;
    private final BillItemRepository billItemRepository;
    private final PatientRepository patientRepository;

    public BillingService(BillRepository billRepository, BillItemRepository billItemRepository, PatientRepository patientRepository) {
        this.billRepository = billRepository;
        this.billItemRepository = billItemRepository;
        this.patientRepository = patientRepository;
    }

    public List<Map<String, Object>> getAll() {
        return billRepository.findAllDetailed().stream().map(b -> ResponseMapper.bill(b, billItemRepository.findByBill_Id(b.getId()))).toList();
    }

    @Transactional
    public Map<String, Object> create(BillingController.CreateBillRequest request) {
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid patient"));

        double amount = request.items().stream()
                .mapToDouble(i -> (i.quantity() == null ? 1 : i.quantity()) * (i.unitPrice() == null ? 0.0 : i.unitPrice()))
                .sum();
        double discount = request.discount() == null ? 0.0 : request.discount();
        double tax = request.tax() == null ? 0.0 : request.tax();
        double totalAmount = amount - discount + (amount * tax) / 100.0;

        Bill bill = new Bill();
        bill.setId(IdGenerator.cuidLike());
        bill.setBillNumber(IdGenerator.sequentialCode("BILL", billRepository.count(), 6));
        bill.setPatient(patient);
        bill.setAppointmentId(request.appointmentId());
        bill.setAmount(amount);
        bill.setDiscount(discount);
        bill.setTax(tax);
        bill.setTotalAmount(totalAmount);
        bill.setPaidAmount(0.0);
        bill.setStatus(BillStatus.PENDING);
        bill.setDueDate(parseDate(request.dueDate()));
        bill.setNotes(request.notes());
        bill.setCreatedAt(LocalDateTime.now());
        bill.setUpdatedAt(LocalDateTime.now());

        Bill saved = billRepository.save(bill);

        List<BillItem> items = request.items().stream().map(i -> {
            BillItem item = new BillItem();
            int qty = i.quantity() == null ? 1 : i.quantity();
            double price = i.unitPrice() == null ? 0.0 : i.unitPrice();
            item.setId(IdGenerator.cuidLike());
            item.setBill(saved);
            item.setDescription(i.description());
            item.setQuantity(qty);
            item.setUnitPrice(price);
            item.setTotal(qty * price);
            return billItemRepository.save(item);
        }).toList();

        return ResponseMapper.bill(saved, items);
    }

    @Transactional
    public Map<String, Object> update(String id, BillingController.UpdateBillRequest request) {
        Bill bill = billRepository.findDetailedById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Bill not found"));

        if (request.status() != null) {
            BillStatus status = BillStatus.valueOf(request.status());
            bill.setStatus(status);
            if (status == BillStatus.PAID) {
                bill.setPaidAt(LocalDateTime.now());
            }
        }

        if (request.paidAmount() != null) {
            bill.setPaidAmount(request.paidAmount());
        }

        bill.setUpdatedAt(LocalDateTime.now());
        Bill saved = billRepository.save(bill);
        return ResponseMapper.bill(saved, billItemRepository.findByBill_Id(saved.getId()));
    }

    private LocalDateTime parseDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return OffsetDateTime.parse(value).toLocalDateTime();
        } catch (Exception ignored) {
            return LocalDate.parse(value).atStartOfDay();
        }
    }
}
