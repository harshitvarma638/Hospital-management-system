package com.hospital.hms.repository;

import com.hospital.hms.model.Doctor;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface DoctorRepository extends JpaRepository<Doctor, String> {

    @Query("select d from Doctor d join fetch d.user u join fetch d.department dep order by d.createdAt desc")
    List<Doctor> findAllWithUserAndDepartment();

    long countByDepartment_Id(String departmentId);
}
