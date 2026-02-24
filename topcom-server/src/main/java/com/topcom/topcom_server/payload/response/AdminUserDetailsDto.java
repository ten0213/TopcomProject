package com.topcom.topcom_server.payload.response;

import java.time.LocalDateTime;
import java.util.List;

public class AdminUserDetailsDto {
    private Long id;
    private String username;
    private String email;
    private List<String> roles;
    private boolean enabled;
    private boolean approved;
    private boolean banned;
    private boolean deleted;
    private String passwordHash; // To display the hashed password
    private String plainPassword; // To display the plain password (DEPRECATED/INSECURE - Dev only)
    private List<AdminOrderDto> orders;
    private List<AdminCartItemDto> cartItems;
    private List<CommentDto> comments;

    public AdminUserDetailsDto(Long id, String username, String email, List<String> roles, boolean enabled,
            boolean approved,
            boolean banned,
            boolean deleted, String passwordHash, String plainPassword, List<AdminOrderDto> orders,
            List<AdminCartItemDto> cartItems,
            List<CommentDto> comments) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.roles = roles;
        this.enabled = enabled;
        this.approved = approved;
        this.banned = banned;
        this.deleted = deleted;
        this.passwordHash = passwordHash;
        this.plainPassword = plainPassword;
        this.orders = orders;
        this.cartItems = cartItems;
        this.comments = comments;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public List<String> getRoles() {
        return roles;
    }

    public void setRoles(List<String> roles) {
        this.roles = roles;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public boolean isApproved() {
        return approved;
    }

    public void setApproved(boolean approved) {
        this.approved = approved;
    }

    public boolean isBanned() {
        return banned;
    }

    public void setBanned(boolean banned) {
        this.banned = banned;
    }

    public boolean isDeleted() {
        return deleted;
    }

    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getPlainPassword() {
        return plainPassword;
    }

    public void setPlainPassword(String plainPassword) {
        this.plainPassword = plainPassword;
    }

    public List<AdminOrderDto> getOrders() {
        return orders;
    }

    public void setOrders(List<AdminOrderDto> orders) {
        this.orders = orders;
    }

    public List<AdminCartItemDto> getCartItems() {
        return cartItems;
    }

    public void setCartItems(List<AdminCartItemDto> cartItems) {
        this.cartItems = cartItems;
    }

    public List<CommentDto> getComments() {
        return comments;
    }

    public void setComments(List<CommentDto> comments) {
        this.comments = comments;
    }

    // Nested DTOs
    public static class AdminOrderDto {
        private Long id;
        private String merchantUid;
        private Long amount;
        private String status;
        private LocalDateTime createdAt;
        private String productName; // Simplified for list view

        public AdminOrderDto(Long id, String merchantUid, Long amount, String status, LocalDateTime createdAt,
                String productName) {
            this.id = id;
            this.merchantUid = merchantUid;
            this.amount = amount;
            this.status = status;
            this.createdAt = createdAt;
            this.productName = productName;
        }

        // Getters
        public Long getId() {
            return id;
        }

        public String getMerchantUid() {
            return merchantUid;
        }

        public Long getAmount() {
            return amount;
        }

        public String getStatus() {
            return status;
        }

        public LocalDateTime getCreatedAt() {
            return createdAt;
        }

        public String getProductName() {
            return productName;
        }
    }

    public static class AdminCartItemDto {
        private Long id;
        private String productName;
        private int quantity;
        private int price;
        private String imageUrl;

        public AdminCartItemDto(Long id, String productName, int quantity, int price, String imageUrl) {
            this.id = id;
            this.productName = productName;
            this.quantity = quantity;
            this.price = price;
            this.imageUrl = imageUrl;
        }

        // Getters
        public Long getId() {
            return id;
        }

        public String getProductName() {
            return productName;
        }

        public int getQuantity() {
            return quantity;
        }

        public int getPrice() {
            return price;
        }

        public String getImageUrl() {
            return imageUrl;
        }
    }
}
