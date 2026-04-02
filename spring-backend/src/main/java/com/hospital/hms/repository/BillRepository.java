package com.hospital.hms.repository;

import com.hospital.hms.model.Bill;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BillRepository extends JpaRepository<Bill, String> {

    @Query("""
            select distinct b from Bill b
            join fetch b.patient p
            join fetch p.user
            order by b.createdAt desc
            """)
    List<Bill> findAllDetailed();

    @Query("""
            select b from Bill b
            join fetch b.patient p
            join fetch p.user
            where b.id = :id
            """)
    java.util.Optional<Bill> findDetailedById(@Param("id") String id);
}
