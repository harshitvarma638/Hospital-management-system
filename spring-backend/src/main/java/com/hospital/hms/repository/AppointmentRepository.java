package com.hospital.hms.repository;

import com.hospital.hms.model.Appointment;
import com.hospital.hms.model.AppointmentStatus;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppointmentRepository extends JpaRepository<Appointment, String> {

    @Query("""
            select a from Appointment a
            join fetch a.patient p
            join fetch p.user
            join fetch a.doctor d
            join fetch d.user
            join fetch d.department
            where (:status is null or a.status = :status)
              and (:startOfDay is null or (a.date >= :startOfDay and a.date <= :endOfDay))
            order by a.date desc, a.startTime asc
            """)
    List<Appointment> findForList(
            @Param("status") AppointmentStatus status,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay);

    @Query("""
            select a from Appointment a
            join fetch a.patient p
            join fetch p.user
            join fetch a.doctor d
            join fetch d.user
            join fetch d.department
            where a.id = :id
            """)
    java.util.Optional<Appointment> findByIdDetailed(@Param("id") String id);

    @Query("""
            select a from Appointment a
            join fetch a.doctor d
            join fetch d.user
            where a.patient.id = :patientId
            order by a.date desc
            """)
    List<Appointment> findTop10ByPatientIdOrderByDateDesc(@Param("patientId") String patientId);

    long countByDoctor_Id(String doctorId);
}
