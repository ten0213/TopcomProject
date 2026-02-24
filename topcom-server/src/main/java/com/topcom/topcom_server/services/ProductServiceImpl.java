package com.topcom.topcom_server.services;

import com.topcom.topcom_server.models.Product;

import com.topcom.topcom_server.repository.CartItemRepository;
import com.topcom.topcom_server.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private com.topcom.topcom_server.repository.CommentRepository commentRepository;

    @Override
    public List<Product> findAll() {
        return productRepository.findAll();
    }

    @Override
    public Optional<Product> findById(Long id) {
        return productRepository.findById(id);
    }

    @Override
    public Product save(Product product) {
        return productRepository.save(product);
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isPresent()) {
            cartItemRepository.deleteByProduct(product.get());
            commentRepository.deleteByProduct(product.get());
            productRepository.delete(product.get());
        }
    }
}
