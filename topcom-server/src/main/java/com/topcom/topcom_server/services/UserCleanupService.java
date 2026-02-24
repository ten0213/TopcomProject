package com.topcom.topcom_server.services;

import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserCleanupService {

    @Autowired
    private UserRepository userRepository;

    // Run every minute
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void cleanupUnverifiedUsers() {
        LocalDateTime now = LocalDateTime.now();
        List<User> expiredUsers = userRepository.findByEnabledFalseAndVerificationCodeExpiresAtBefore(now);

        if (!expiredUsers.isEmpty()) {
            userRepository.deleteAll(expiredUsers);
            System.out.println("Deleted " + expiredUsers.size() + " unverified users with expired verification codes.");
        }
    }
}
