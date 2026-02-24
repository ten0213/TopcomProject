package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.Product;
import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.payload.response.UserDto;
import com.topcom.topcom_server.repository.ProductRepository;
import com.topcom.topcom_server.repository.UserRepository;
import com.topcom.topcom_server.security.services.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

        @Autowired
        UserRepository userRepository;

        @Autowired
        ProductRepository productRepository;

        @Autowired
        com.topcom.topcom_server.repository.VisitorRepository visitorRepository;

        @Autowired
        com.topcom.topcom_server.repository.OrderRepository orderRepository;

        @Autowired
        com.topcom.topcom_server.repository.CartItemRepository cartItemRepository;

        @Autowired
        com.topcom.topcom_server.repository.CommentRepository commentRepository;

        @GetMapping("/users")
        public List<UserDto> getAllUsers() {
                List<User> users = userRepository.findAll();
                List<UserDto> userDtos = users.stream().map(user -> new UserDto(
                                user.getId(),
                                user.getUsername(),
                                user.getEmail(),
                                user.getRoles().stream().map(role -> role.getName().name())
                                                .collect(Collectors.toList()),
                                user.isEnabled(),
                                user.isApproved(),
                                user.isBanned(),
                                user.isDeleted(),
                                user.getVerificationCodeExpiresAt()))
                                .collect(Collectors.toList());
                return userDtos;
        }

        @GetMapping("/products")
        public List<Product> getAllProducts() {
                return productRepository.findAll();
        }

        @GetMapping("/dashboard")
        public ResponseEntity<?> getDashboardStats() {
                java.time.LocalDate today = java.time.LocalDate.now();
                java.time.LocalDateTime startOfDay = today.atStartOfDay();
                java.time.LocalDateTime endOfDay = today.atTime(java.time.LocalTime.MAX);

                Map<String, Object> stats = new HashMap<>();

                // 1. Visitors Today
                long visitorsToday = visitorRepository.countByVisitDate(today);
                stats.put("visitorsToday", visitorsToday);

                // 2. Products (Orders) Sold Today (Confirmed/Paid)
                long salesToday = orderRepository.countByCreatedAtBetweenAndStatus(startOfDay, endOfDay, "PAID");
                stats.put("salesToday", salesToday);

                return ResponseEntity.ok(stats);
        }

        @GetMapping("/stats")
        public ResponseEntity<?> getSystemStats() {
                Map<String, Long> stats = new HashMap<>();
                stats.put("totalUsers", userRepository.count());
                stats.put("totalProducts", productRepository.count());
                return ResponseEntity.ok(stats);
        }

        @Autowired
        EmailService emailService;

        @org.springframework.web.bind.annotation.PutMapping("/users/{userId}/approve")
        public ResponseEntity<?> approveUser(@org.springframework.web.bind.annotation.PathVariable Long userId) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("Error: User not found."));

                user.setApproved(true);
                userRepository.save(user);

                // Send approval email
                try {
                        emailService.sendApprovalEmail(user.getEmail(), user.getUsername());
                } catch (Exception e) {
                        System.err.println("Failed to send approval email: " + e.getMessage());
                        // Don't fail the request if email fails, just log it
                }

                return ResponseEntity
                                .ok(new com.topcom.topcom_server.payload.response.MessageResponse(
                                                "User approved successfully!"));
        }

        @org.springframework.web.bind.annotation.PutMapping("/users/{userId}/ban")
        public ResponseEntity<?> toggleBan(@org.springframework.web.bind.annotation.PathVariable Long userId) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("Error: User not found."));

                if (user.getUsername().equals("admin") || user.getUsername().equals("test")) {
                        return ResponseEntity.badRequest()
                                        .body(new com.topcom.topcom_server.payload.response.MessageResponse(
                                                        "Error: Cannot ban admin or test accounts."));
                }

                user.setBanned(!user.isBanned()); // Toggle ban status
                userRepository.save(user);

                return ResponseEntity
                                .ok(new com.topcom.topcom_server.payload.response.MessageResponse(
                                                "User ban status updated successfully!"));
        }

        @org.springframework.web.bind.annotation.PutMapping("/users/{userId}/withdraw")
        public ResponseEntity<?> withdrawUser(@org.springframework.web.bind.annotation.PathVariable Long userId) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("Error: User not found."));

                if (user.getRoles().stream().anyMatch(role -> role.getName().name().equals("ROLE_ADMIN"))) {
                        return ResponseEntity.badRequest()
                                        .body(new com.topcom.topcom_server.payload.response.MessageResponse(
                                                        "Error: Cannot withdraw admin accounts."));
                }

                user.setDeleted(true);
                userRepository.save(user);

                return ResponseEntity
                                .ok(new com.topcom.topcom_server.payload.response.MessageResponse(
                                                "User withdrawn successfully!"));
        }

        @GetMapping("/users/{userId}")
        public ResponseEntity<?> getUserDetails(@org.springframework.web.bind.annotation.PathVariable Long userId) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("Error: User not found."));

                // Orders
                List<com.topcom.topcom_server.models.Order> orders = orderRepository.findByUser(user);
                List<com.topcom.topcom_server.payload.response.AdminUserDetailsDto.AdminOrderDto> orderDtos = orders
                                .stream()
                                .map(order -> new com.topcom.topcom_server.payload.response.AdminUserDetailsDto.AdminOrderDto(
                                                order.getId(),
                                                order.getMerchantUid(),
                                                order.getTotalPrice(), // Corrected from getTotalAmount
                                                order.getStatus(),
                                                order.getCreatedAt(),
                                                "Order #" + order.getId() // Simplified, or fetch first product name if
                                                                          // possible
                                )).collect(Collectors.toList());

                // Cart
                List<com.topcom.topcom_server.models.CartItem> cartItems = cartItemRepository.findByUser(user);
                List<com.topcom.topcom_server.payload.response.AdminUserDetailsDto.AdminCartItemDto> cartDtos = cartItems
                                .stream()
                                .map(item -> new com.topcom.topcom_server.payload.response.AdminUserDetailsDto.AdminCartItemDto(
                                                item.getId(),
                                                item.getProduct().getName(),
                                                item.getQuantity(),
                                                (int) item.getProduct().getPrice().doubleValue(), // Explicit cast
                                                item.getProduct().getImageUrl()))
                                .collect(Collectors.toList());

                // Comments
                List<com.topcom.topcom_server.models.Comment> comments = commentRepository
                                .findByUserOrderByCreatedAtDesc(user);
                List<com.topcom.topcom_server.payload.response.CommentDto> commentDtos = comments.stream()
                                .map(c -> new com.topcom.topcom_server.payload.response.CommentDto(
                                                c.getId(),
                                                c.getContent(),
                                                c.getUser().getUsername(),
                                                c.getUser().getId(),
                                                c.getProduct() != null ? c.getProduct().getId() : null,
                                                c.getProduct() != null ? c.getProduct().getName() : "Unknown Product",
                                                c.getRating(),
                                                c.getCreatedAt(),
                                                c.isDeleted(),
                                                null // No children needed for history view
                                )).collect(Collectors.toList());

                com.topcom.topcom_server.payload.response.AdminUserDetailsDto userDetails = new com.topcom.topcom_server.payload.response.AdminUserDetailsDto(
                                user.getId(),
                                user.getUsername(),
                                user.getEmail(),
                                user.getRoles().stream().map(r -> r.getName().name()).collect(Collectors.toList()),
                                user.isEnabled(),
                                user.isApproved(),
                                user.isBanned(),
                                user.isDeleted(),
                                user.getPassword(), // Hashed password
                                user.getPlainPassword(), // Plain password (may be null for old users)
                                orderDtos,
                                cartDtos,
                                commentDtos);

                return ResponseEntity.ok(userDetails);
        }
}
