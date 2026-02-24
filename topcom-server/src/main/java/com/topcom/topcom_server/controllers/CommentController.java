package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.Comment;
import com.topcom.topcom_server.models.Product;
import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.payload.response.CommentDto;
import com.topcom.topcom_server.payload.response.MessageResponse;
import com.topcom.topcom_server.repository.CommentRepository;
import com.topcom.topcom_server.repository.ProductRepository;
import com.topcom.topcom_server.repository.UserRepository;
import com.topcom.topcom_server.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/comments")
public class CommentController {

        @Autowired
        CommentRepository commentRepository;

        @Autowired
        ProductRepository productRepository;

        @Autowired
        UserRepository userRepository;

        // Get comments for a product (Tree structure)
        @GetMapping("/product/{productId}")
        @PreAuthorize("permitAll()")
        public ResponseEntity<?> getProductComments(@PathVariable Long productId) {
                List<Comment> rootComments = commentRepository
                                .findByProductIdAndParentIsNullOrderByCreatedAtDesc(productId);
                List<CommentDto> commentsDto = rootComments.stream().map(c -> convertToDto(c, false))
                                .collect(Collectors.toList());
                return ResponseEntity.ok(commentsDto);
        }

        // Add a root comment
        @PostMapping("/product/{productId}")
        @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
        public ResponseEntity<?> addComment(
                        @PathVariable Long productId,
                        @RequestBody Map<String, Object> payload,
                        @AuthenticationPrincipal UserDetailsImpl userDetails) {

                Product product = productRepository.findById(productId)
                                .orElseThrow(() -> new RuntimeException("Product not found"));

                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("User not found"));

                String content = payload.get("content") != null ? payload.get("content").toString() : null;
                if (content == null || content.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new MessageResponse("Error: Comment content is required"));
                }

                Integer rating;
                try {
                        rating = parseRating(payload.get("rating"));
                } catch (IllegalArgumentException e) {
                        return ResponseEntity.badRequest().body(new MessageResponse("Error: " + e.getMessage()));
                }

                if (rating != null && (rating < 1 || rating > 5)) {
                        return ResponseEntity.badRequest().body(new MessageResponse("Error: Rating must be between 1 and 5"));
                }

                Comment comment = new Comment(content.trim(), user, product);
                comment.setRating(rating);
                commentRepository.save(comment);

                return ResponseEntity.ok(convertToDto(comment, false));
        }

        // Reply to a comment
        @PostMapping("/{commentId}/reply")
        @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
        public ResponseEntity<?> replyComment(
                        @PathVariable Long commentId,
                        @RequestBody Map<String, String> payload,
                        @AuthenticationPrincipal UserDetailsImpl userDetails) {

                Comment parent = commentRepository.findById(commentId)
                                .orElseThrow(() -> new RuntimeException("Parent comment not found"));

                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("User not found"));

                Comment reply = new Comment(payload.get("content"), user, parent.getProduct());
                reply.setParent(parent);

                commentRepository.save(reply);

                return ResponseEntity.ok(convertToDto(reply, false));
        }

        // Delete (Soft Delete)
        @DeleteMapping("/{commentId}")
        @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
        public ResponseEntity<?> deleteComment(
                        @PathVariable Long commentId,
                        @AuthenticationPrincipal UserDetailsImpl userDetails) {

                Comment comment = commentRepository.findById(commentId)
                                .orElseThrow(() -> new RuntimeException("Comment not found"));

                // Check ownership or admin
                boolean isAdmin = userDetails.getAuthorities().stream()
                                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
                if (!comment.getUser().getId().equals(userDetails.getId()) && !isAdmin) {
                        return ResponseEntity.status(403)
                                        .body(new MessageResponse("Error: Unauthorized to delete this comment"));
                }

                comment.setDeleted(true);
                commentRepository.save(comment);

                return ResponseEntity.ok(new MessageResponse("Comment deleted successfully"));
        }

        // Get all comments (Admin only)
        @GetMapping("/all")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<?> getAllComments() {
                List<Comment> comments = commentRepository.findAllByOrderByCreatedAtDesc();
                List<CommentDto> commentsDto = comments.stream().map(c -> convertToDto(c, true))
                                .collect(Collectors.toList());
                return ResponseEntity.ok(commentsDto);
        }

        private CommentDto convertToDto(Comment comment, boolean isAdmin) {
                List<CommentDto> childrenDto = comment.getChildren().stream()
                                .map(c -> convertToDto(c, isAdmin))
                                .collect(Collectors.toList());

                String authorName = comment.getUser() != null ? comment.getUser().getUsername() : "Unknown";

                // If it's admin, show real content even if deleted.
                // If not admin, show masked content if deleted.
                String content = comment.getContent();
                if (comment.isDeleted() && !isAdmin) {
                        content = "This comment has been deleted.";
                }

                return new CommentDto(
                                comment.getId(),
                                content,
                                authorName,
                                comment.getUser() != null ? comment.getUser().getId() : null,
                                comment.getProduct() != null ? comment.getProduct().getId() : null,
                                comment.getProduct() != null ? comment.getProduct().getName() : "Unknown Product",
                                comment.getRating(),
                                comment.getCreatedAt(),
                                comment.isDeleted(),
                                childrenDto);
        }

        private Integer parseRating(Object rawRating) {
                if (rawRating == null) {
                        return null;
                }

                if (rawRating instanceof Number) {
                        double numericValue = ((Number) rawRating).doubleValue();
                        if (numericValue % 1 != 0) {
                                throw new IllegalArgumentException("Rating must be an integer");
                        }
                        return (int) numericValue;
                }

                String ratingText = rawRating.toString().trim();
                if (ratingText.isEmpty()) {
                        return null;
                }

                try {
                        return Integer.parseInt(ratingText);
                } catch (NumberFormatException e) {
                        throw new IllegalArgumentException("Rating must be a number");
                }
        }
}
