package com.hospital.hms.repository;

import com.hospital.hms.model.Patient;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PatientRepository extends JpaRepository<Patient, String> {

    @Query("""
            select p from Patient p join p.user u
            where (:search = ''
                or lower(u.name) like lower(concat('%', :search, '%'))
                or lower(p.patientId) like lower(concat('%', :search, '%'))
                or lower(coalesce(p.phone, '')) like lower(concat('%', :search, '%')))
            """)
    Page<Patient> search(@Param("search") String search, Pageable pageable);

    @Query("select p from Patient p join fetch p.user where p.id = :id")
    Optional<Patient> findByIdWithUser(@Param("id") String id);
}
