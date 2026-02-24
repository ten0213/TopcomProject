package com.topcom.topcom_server.security.services;

import org.springframework.stereotype.Service;

@Service
public class ConsoleEmailService implements EmailService {

    @Override
    public void sendVerificationEmail(String to, String code) {
        System.out.println("----- EMAIL SIMULATION -----");
        System.out.println("To: " + to);
        System.out.println("Subject: TopCom 이메일 인증 안내");
        System.out.println("Body: 인증 코드: " + code + " (3분 후 만료)");
        System.out.println("----------------------------");
    }

    @Override
    public void sendApprovalEmail(String to, String username) {
        System.out.println("----- EMAIL SIMULATION (APPROVAL) -----");
        System.out.println("To: " + to);
        System.out.println("Subject: TopCom 가입 승인 안내");
        System.out.println("Body: " + username + "님, 가입이 승인되었습니다. 환영합니다!");
        System.out.println("---------------------------------------");
    }
}
