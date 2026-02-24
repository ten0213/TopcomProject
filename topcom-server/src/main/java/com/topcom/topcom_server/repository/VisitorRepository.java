package com.topcom.topcom_server.repository;

import com.topcom.topcom_server.models.Visitor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface VisitorRepository extends JpaRepository<Visitor, Long> {
    Optional<Visitor> findByIpAddressAndVisitDate(String ipAddress, LocalDate visitDate);

    long countByVisitDate(LocalDate visitDate);
}
