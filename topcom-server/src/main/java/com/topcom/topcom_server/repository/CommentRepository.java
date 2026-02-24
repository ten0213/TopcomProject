package com.topcom.topcom_server.repository;

import com.topcom.topcom_server.models.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    // Fetch only root comments (parent is null) for a product
    List<Comment> findByProductIdAndParentIsNullOrderByCreatedAtDesc(Long productId);

    // Fetch all comments for admin (flat list)
    List<Comment> findAllByOrderByCreatedAtDesc();

    // Fetch comments by user
    List<Comment> findByUserOrderByCreatedAtDesc(com.topcom.topcom_server.models.User user);

    // Delete comments by product
    void deleteByProduct(com.topcom.topcom_server.models.Product product);
}
