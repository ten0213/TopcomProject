package com.topcom.topcom_server.models;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "visitors", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "ip_address", "visit_date" })
})
public class Visitor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ip_address", nullable = false)
    private String ipAddress;

    @Column(name = "visit_date", nullable = false)
    private LocalDate visitDate;

    public Visitor() {
    }

    public Visitor(String ipAddress, LocalDate visitDate) {
        this.ipAddress = ipAddress;
        this.visitDate = visitDate;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public void setIpAddress(String ipAddress) {
        this.ipAddress = ipAddress;
    }

    public LocalDate getVisitDate() {
        return visitDate;
    }

    public void setVisitDate(LocalDate visitDate) {
        this.visitDate = visitDate;
    }
}
