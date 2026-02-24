package com.topcom.topcom_server.security.services;

public interface EmailService {
    void sendVerificationEmail(String to, String code);

    void sendApprovalEmail(String to, String username);
}
