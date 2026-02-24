package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.Visitor;
import com.topcom.topcom_server.repository.VisitorRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/stats")
public class PublicStatsController {

    @Autowired
    VisitorRepository visitorRepository;

    @PostMapping("/visit")
    public ResponseEntity<?> recordVisit(HttpServletRequest request) {
        String ipAddress = request.getHeader("X-Forwarded-For");
        if (ipAddress == null || ipAddress.isEmpty()) {
            ipAddress = request.getRemoteAddr();
        }

        // If multiple IPs in X-Forwarded-For, take the first one
        if (ipAddress != null && ipAddress.contains(",")) {
            ipAddress = ipAddress.split(",")[0].trim();
        }

        LocalDate today = LocalDate.now();

        if (visitorRepository.findByIpAddressAndVisitDate(ipAddress, today).isEmpty()) {
            visitorRepository.save(new Visitor(ipAddress, today));
        }

        return ResponseEntity.ok().build();
    }
}
