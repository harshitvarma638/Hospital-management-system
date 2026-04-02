package com.hospital.hms.repository;

import com.hospital.hms.model.MedicalRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, String> {
    List<MedicalRecord> findTop5ByPatient_IdOrderByRecordDateDesc(String patientId);
}
