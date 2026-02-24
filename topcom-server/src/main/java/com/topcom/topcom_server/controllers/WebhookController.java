package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.Order;
import com.topcom.topcom_server.repository.OrderRepository;
import com.topcom.topcom_server.services.PortOneService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/payment")
public class WebhookController {

    @Autowired
    OrderRepository orderRepository;

    @Autowired
    PortOneService portOneService;

    @PostMapping("/webhook")
    public ResponseEntity<?> handleWebhook(@RequestBody Map<String, Object> payload) {
        String impUid = (String) payload.get("imp_uid");
        String merchantUid = (String) payload.get("merchant_uid");
        String status = (String) payload.get("status");

        // PortOne sends status changes here.
        // We should verify again via API to be safe.
        // But typically webhook is trusted if IP whitelisted.

        // For simplicity, we just log it or update status if it exists.
        System.out.println("Webhook received: " + impUid + ", Status: " + status);

        // Logic: If status is 'paid' and we don't have this order yet (rare case if
        // frontend failed),
        // we might process it. Or update status to 'CANCELLED' if status is
        // 'cancelled'.

        return ResponseEntity.ok("Webhook received");
    }
}
