package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.payload.response.OrderResponse;
import com.topcom.topcom_server.security.services.UserDetailsImpl;
import com.topcom.topcom_server.services.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    OrderService orderService;

    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getMyOrders() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();

        List<OrderResponse> orders = orderService.getUserOrders(userDetails.getId());
        return ResponseEntity.ok(orders);
    }
}
