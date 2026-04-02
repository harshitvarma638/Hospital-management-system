package com.hospital.hms.repository;

import com.hospital.hms.model.BillItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BillItemRepository extends JpaRepository<BillItem, String> {
    List<BillItem> findByBill_Id(String billId);
}
