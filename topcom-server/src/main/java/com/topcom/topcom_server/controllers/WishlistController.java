package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.Product;
import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.models.Wishlist;
import com.topcom.topcom_server.repository.ProductRepository;
import com.topcom.topcom_server.repository.UserRepository;
import com.topcom.topcom_server.repository.WishlistRepository;
import com.topcom.topcom_server.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> getMyWishlist(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        List<Wishlist> wishlist = wishlistRepository.findByUserOrderByCreatedAtDesc(user);

        // Return only the products
        return ResponseEntity.ok(wishlist.stream().map(Wishlist::getProduct).collect(Collectors.toList()));
    }

    @PostMapping("/{productId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> addToWishlist(@AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long productId) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Error: Product not found."));

        if (wishlistRepository.existsByUserAndProduct(user, product)) {
            return ResponseEntity.badRequest().body("Product already in wishlist.");
        }

        Wishlist wishlist = new Wishlist(user, product);
        wishlistRepository.save(wishlist);

        return ResponseEntity.ok("Product added to wishlist.");
    }

    @DeleteMapping("/{productId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> removeFromWishlist(@AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long productId) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Error: Product not found."));

        wishlistRepository.deleteByUserAndProduct(user, product);

        return ResponseEntity.ok("Product removed from wishlist.");
    }

    @GetMapping("/check")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> getMyWishlistIds(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        List<Wishlist> wishlist = wishlistRepository.findByUserOrderByCreatedAtDesc(user);
        List<Long> productIds = wishlist.stream()
                .map(w -> w.getProduct().getId())
                .collect(Collectors.toList());

        return ResponseEntity.ok(productIds);
    }
}
