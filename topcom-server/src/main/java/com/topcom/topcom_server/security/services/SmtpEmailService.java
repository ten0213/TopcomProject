package com.topcom.topcom_server.security.services;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@Primary
public class SmtpEmailService implements EmailService {

    @Autowired
    private JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Override
    public void sendVerificationEmail(String to, String code) {
        MimeMessage message = javaMailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, "utf-8");

        try {
            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("TopCom 이메일 인증 안내");

            String htmlMsg = "<h3>TopCom 이메일 인증</h3>"
                    + "<p>회원가입을 환영합니다. 아래의 인증 코드를 입력하여 계정을 확인해주세요:</p>"
                    + "<h2 style='color:blue;'>" + code + "</h2>"
                    + "<p>이 코드는 3분 후 만료됩니다.</p>";

            helper.setText(htmlMsg, true);

            javaMailSender.send(message);
            System.out.println("Wait, email sent to " + to);
        } catch (MessagingException e) {
            System.err.println("Failed to send email: " + e.getMessage());
            throw new RuntimeException("Failed to send email", e);
        }
    }

    @Override
    public void sendApprovalEmail(String to, String username) {
        MimeMessage message = javaMailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, "utf-8");

        try {
            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("TopCom 가입 승인 안내");

            String htmlMsg = "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;'>"
                    + "<h2 style='color: #007bff; text-align: center;'>가입 승인 완료</h2>"
                    + "<hr style='border: 0; border-top: 1px solid #eee; margin: 20px 0;'>"
                    + "<p style='font-size: 16px; line-height: 1.6;'>안녕하세요, <strong>" + username + "</strong>님!</p>"
                    + "<p style='font-size: 16px; line-height: 1.6;'>티오피컴 홈페이지 가입이 최종 <strong>승인</strong>되었습니다. 환영합니다!</p>"
                    + "<p style='font-size: 16px; line-height: 1.6;'>이제 모든 서비스를 정상적으로 이용하실 수 있습니다.</p>"
                    + "<div style='text-align: center; margin-top: 30px;'>"
                    + "<a href='http://13.125.139.31:3000' style='background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;'>홈페이지 바로가기</a>"
                    + "</div>"
                    + "<p style='color: #888; font-size: 12px; margin-top: 30px; text-align: center;'>본 메일은 발신 전용입니다.</p>"
                    + "</div>";

            helper.setText(htmlMsg, true);

            javaMailSender.send(message);
            System.out.println("Approval email sent to " + to);
        } catch (MessagingException e) {
            System.err.println("Failed to send email: " + e.getMessage());
            throw new RuntimeException("Failed to send email", e);
        }
    }
}
