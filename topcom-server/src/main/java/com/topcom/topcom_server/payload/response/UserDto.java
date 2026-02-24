package com.topcom.topcom_server.payload.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public class UserDto {
    private Long id;
    private String username;
    private String email;
    private List<String> roles;
    private boolean enabled;
    private boolean isApproved;
    private boolean isBanned;
    private boolean isDeleted; // Added field
    private LocalDateTime verificationCodeExpiresAt;

    public UserDto(Long id, String username, String email, List<String> roles, boolean enabled, boolean isApproved,
            boolean isBanned, boolean isDeleted, // Added parameter
            LocalDateTime verificationCodeExpiresAt) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.roles = roles;
        this.enabled = enabled;
        this.isApproved = isApproved;
        this.isBanned = isBanned;
        this.isDeleted = isDeleted; // Initialized field
        this.verificationCodeExpiresAt = verificationCodeExpiresAt;
    }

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
        return isApproved;
    }

    public void setApproved(boolean approved) {
        isApproved = approved;
    }

    public boolean isBanned() {
        return isBanned;
    }

    public void setBanned(boolean banned) {
        isBanned = banned;
    }

    public boolean isDeleted() {
        return isDeleted;
    }

    public void setDeleted(boolean deleted) {
        isDeleted = deleted;
    }

    public LocalDateTime getVerificationCodeExpiresAt() {
        return verificationCodeExpiresAt;
    }

    public void setVerificationCodeExpiresAt(LocalDateTime verificationCodeExpiresAt) {
        this.verificationCodeExpiresAt = verificationCodeExpiresAt;
    }
}
