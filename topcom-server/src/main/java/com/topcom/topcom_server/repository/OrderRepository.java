package com.topcom.topcom_server.repository;

import com.topcom.topcom_server.models.Order;
import com.topcom.topcom_server.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUser(User user);

    Optional<Order> findByMerchantUid(String merchantUid);

    long countByCreatedAtBetweenAndStatus(java.time.LocalDateTime start, java.time.LocalDateTime end, String status);
}
