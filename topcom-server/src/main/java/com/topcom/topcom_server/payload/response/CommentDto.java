package com.topcom.topcom_server.payload.response;

import java.time.LocalDateTime;
import java.util.List;

public class CommentDto {
    private Long id;
    private String content;
    private String authorName;
    private Long authorId;
    private Long productId;
    private String productName;
    private Integer rating;
    private LocalDateTime createdAt;
    private boolean isDeleted;
    private List<CommentDto> children;

    public CommentDto(Long id, String content, String authorName, Long authorId, Long productId, String productName,
            Integer rating, LocalDateTime createdAt,
            boolean isDeleted, List<CommentDto> children) {
        this.id = id;
        this.content = content;
        this.authorName = authorName;
        this.authorId = authorId;
        this.productId = productId;
        this.productName = productName;
        this.rating = rating;
        this.createdAt = createdAt;
        this.isDeleted = isDeleted;
        this.children = children;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getAuthorName() {
        return authorName;
    }

    public void setAuthorName(String authorName) {
        this.authorName = authorName;
    }

    public Long getAuthorId() {
        return authorId;
    }

    public void setAuthorId(Long authorId) {
        this.authorId = authorId;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public boolean isDeleted() {
        return isDeleted;
    }

    public void setDeleted(boolean deleted) {
        isDeleted = deleted;
    }

    public List<CommentDto> getChildren() {
        return children;
    }

    public void setChildren(List<CommentDto> children) {
        this.children = children;
    }
}
