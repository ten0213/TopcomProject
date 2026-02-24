package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.CartItem;
import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.payload.request.CartRequest;
import com.topcom.topcom_server.payload.response.MessageResponse;
import com.topcom.topcom_server.repository.CartItemRepository;
import com.topcom.topcom_server.repository.UserRepository;
import com.topcom.topcom_server.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/cart")
public class CartController {
    @Autowired
    CartItemRepository cartItemRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    com.topcom.topcom_server.repository.ProductRepository productRepository;

    @GetMapping
    public ResponseEntity<?> getCart() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId()).get();
        List<CartItem> items = cartItemRepository.findByUser(user);

        items.forEach(item -> {
            com.topcom.topcom_server.models.Product product = item.getProduct();
            if (product != null && product.getImageUrl() != null && !product.getImageUrl().startsWith("http")) {
                String fileDownloadUri = org.springframework.web.servlet.support.ServletUriComponentsBuilder
                        .fromCurrentContextPath()
                        .path("/uploads/")
                        .path(product.getImageUrl())
                        .toUriString();
                product.setImageUrl(fileDownloadUri);
            }
        });

        return ResponseEntity.ok(items);
    }

    @PostMapping
    public ResponseEntity<?> addToCart(@Valid @RequestBody CartRequest cartRequest) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId()).get();

        com.topcom.topcom_server.models.Product product = productRepository.findById(cartRequest.getProductId())
                .orElseThrow(() -> new RuntimeException("Error: Product not found."));

        Optional<CartItem> existingItem = cartItemRepository.findByUserAndProduct(user, product);

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + cartRequest.getQuantity());
            cartItemRepository.save(item);
        } else {
            CartItem item = new CartItem(user, product, cartRequest.getQuantity());
            cartItemRepository.save(item);
        }

        return ResponseEntity.ok(new MessageResponse("Item added to cart successfully!"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCartItem(@PathVariable Long id, @RequestBody CartRequest cartRequest) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId()).get();

        CartItem item = cartItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Error: Cart item not found."));

        if (!item.getUser().getId().equals(user.getId())) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Error: You can only update your own cart items."));
        }

        item.setQuantity(cartRequest.getQuantity());
        cartItemRepository.save(item);

        return ResponseEntity.ok(new MessageResponse("Cart item updated successfully!"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeFromCart(@PathVariable Long id) {
        cartItemRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Item removed from cart!"));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearCart() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId()).get();
        cartItemRepository.deleteByUser(user);
        return ResponseEntity.ok(new MessageResponse("Cart cleared!"));
    }
}
