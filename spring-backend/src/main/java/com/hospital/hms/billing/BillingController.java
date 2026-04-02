package com.hospital.hms.billing;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping
    public List<Map<String, Object>> getAll() {
        return billingService.getAll();
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CreateBillRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(billingService.create(request));
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(@PathVariable String id, @RequestBody UpdateBillRequest request) {
        return billingService.update(id, request);
    }

    public record BillItemRequest(
            @NotBlank String description,
            Integer quantity,
            Double unitPrice) {
    }

    public record CreateBillRequest(
            @NotBlank String patientId,
            String appointmentId,
            @NotEmpty List<BillItemRequest> items,
            Double discount,
            Double tax,
            String notes,
            String dueDate) {
    }

    public record UpdateBillRequest(String status, Double paidAmount) {
    }
}
