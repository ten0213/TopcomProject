package com.topcom.topcom_server.services;

import com.topcom.topcom_server.models.Order;
import com.topcom.topcom_server.models.OrderItem;
import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.payload.response.OrderItemResponse;
import com.topcom.topcom_server.payload.response.OrderResponse;
import com.topcom.topcom_server.repository.OrderItemRepository;
import com.topcom.topcom_server.repository.OrderRepository;
import com.topcom.topcom_server.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired
    OrderRepository orderRepository;

    @Autowired
    OrderItemRepository orderItemRepository;

    @Autowired
    UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrders(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        List<Order> orders = orderRepository.findByUser(user);

        return orders.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private OrderResponse convertToDTO(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrder(order);
        List<OrderItemResponse> itemResponses = items.stream().map(item -> new OrderItemResponse(
                item.getId(),
                item.getProduct().getName(),
                item.getQuantity(),
                item.getPrice())).collect(Collectors.toList());

        return new OrderResponse(
                order.getId(),
                order.getStatus(),
                order.getTotalPrice(),
                order.getMerchantUid(),
                order.getCreatedAt(),
                itemResponses);
    }
}
