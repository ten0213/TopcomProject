package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.Order;
import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.payload.request.PaymentRequest;
import com.topcom.topcom_server.payload.response.MessageResponse;
import com.topcom.topcom_server.repository.CartItemRepository;
import com.topcom.topcom_server.repository.OrderRepository;
import com.topcom.topcom_server.repository.UserRepository;
import com.topcom.topcom_server.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import com.topcom.topcom_server.repository.OrderItemRepository;
import com.topcom.topcom_server.services.PortOneService;
import com.topcom.topcom_server.repository.ProductRepository;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/payment")
public class PaymentController {
    // ... existing autowired fields ...

    @Autowired
    OrderRepository orderRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    CartItemRepository cartItemRepository;

    @Autowired
    OrderItemRepository orderItemRepository;

    @Autowired
    PortOneService portOneService;

    @Autowired
    ProductRepository productRepository;

    @PostMapping("/complete")
    @Transactional
    public ResponseEntity<?> completePayment(@Valid @RequestBody PaymentRequest paymentRequest) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        // 1. Verify Payment with PortOne
        boolean isValid = portOneService.verifyPayment(paymentRequest.getImpUid(), paymentRequest.getPaidAmount());
        if (!isValid) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Error: Payment verification failed. Invalid amount or status."));
        }

        // 2. Check for duplicate order
        if (orderRepository.findByMerchantUid(paymentRequest.getMerchantUid()).isPresent()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Order already processed."));
        }

        // 3. Create Order
        Order order = new Order(user, paymentRequest.getPaidAmount(), paymentRequest.getMerchantUid());
        order.setImpUid(paymentRequest.getImpUid());
        order.setStatus("PAID");

        orderRepository.save(order);

        // 3.5. Create OrderItems from CartItems & decrement stock
        List<com.topcom.topcom_server.models.CartItem> cartItems = cartItemRepository.findByUser(user);
        for (com.topcom.topcom_server.models.CartItem cartItem : cartItems) {
            com.topcom.topcom_server.models.OrderItem orderItem = new com.topcom.topcom_server.models.OrderItem(
                    order,
                    cartItem.getProduct(),
                    cartItem.getQuantity(),
                    cartItem.getProduct().getPrice().longValue());
            orderItemRepository.save(orderItem);

            // Decrement stock quantity
            com.topcom.topcom_server.models.Product product = cartItem.getProduct();
            if (product.getStockQuantity() != null) {
                int newStock = product.getStockQuantity() - cartItem.getQuantity();
                product.setStockQuantity(Math.max(newStock, 0));
                productRepository.save(product);
            }
        }

        // 4. Clear Cart
        cartItemRepository.deleteByUser(user);

        return ResponseEntity.ok(new MessageResponse("Payment verified and Order created!"));
    }
}
