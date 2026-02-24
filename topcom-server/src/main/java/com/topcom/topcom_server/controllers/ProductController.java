package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.Product;
import com.topcom.topcom_server.payload.response.MessageResponse;
import com.topcom.topcom_server.services.FilesStorageService;
import com.topcom.topcom_server.services.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    ProductService productService;

    @Autowired
    FilesStorageService storageService;

    @GetMapping
    public List<Product> getAllProducts() {
        List<Product> products = productService.findAll();
        // Update imageUrl to full URL if it exists
        return products.stream().map(product -> {
            if (product.getImageUrl() != null && !product.getImageUrl().startsWith("http")) {
                String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                        .path("/uploads/")
                        .path(product.getImageUrl())
                        .toUriString();
                product.setImageUrl(fileDownloadUri);
            }
            if (product.getDetailImageUrls() != null) {
                List<String> fullDetailUrls = product.getDetailImageUrls().stream().map(url -> {
                    if (url != null && !url.startsWith("http")) {
                        return ServletUriComponentsBuilder.fromCurrentContextPath()
                                .path("/uploads/")
                                .path(url)
                                .toUriString();
                    }
                    return url;
                }).collect(Collectors.toList());
                product.setDetailImageUrls(fullDetailUrls);
            }
            return product;
        }).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable("id") Long id) {
        Optional<Product> productData = productService.findById(id);

        if (productData.isPresent()) {
            Product product = productData.get();
            if (product.getImageUrl() != null && !product.getImageUrl().startsWith("http")) {
                String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                        .path("/uploads/")
                        .path(product.getImageUrl())
                        .toUriString();
                product.setImageUrl(fileDownloadUri);
            }
            if (product.getDetailImageUrls() != null) {
                List<String> fullDetailUrls = product.getDetailImageUrls().stream().map(url -> {
                    if (url != null && !url.startsWith("http")) {
                        return ServletUriComponentsBuilder.fromCurrentContextPath()
                                .path("/uploads/")
                                .path(url)
                                .toUriString();
                    }
                    return url;
                }).collect(Collectors.toList());
                product.setDetailImageUrls(fullDetailUrls);
            }
            return new ResponseEntity<>(product, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createProduct(@RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam(value = "image", required = false) MultipartFile file,
            @RequestParam(value = "detailImages", required = false) List<MultipartFile> detailImages,
            @RequestParam(value = "category", defaultValue = "All") String category,
            @RequestParam(value = "stockQuantity", required = false) Integer stockQuantity,
            @RequestParam(value = "keyFeatures", required = false) List<String> keyFeatures,
            @RequestParam(value = "techSpecs", required = false) String techSpecsJson) {

        System.out.println("DEBUG: createProduct called. Name: " + name);
        if (detailImages != null) {
            System.out.println("DEBUG: detailImages size: " + detailImages.size());
            for (MultipartFile f : detailImages) {
                System.out
                        .println("DEBUG: received detail file: " + f.getOriginalFilename() + ", size: " + f.getSize());
            }
        } else {
            System.out.println("DEBUG: detailImages is NULL");
        }

        String imageUrl = null;
        if (file != null) {
            try {
                imageUrl = storageService.save(file);
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.EXPECTATION_FAILED)
                        .body(new MessageResponse("Could not upload the file: " + file.getOriginalFilename() + "!"));
            }
        }

        Product product = new Product(name, description, price, imageUrl, category);

        if (stockQuantity != null) {
            product.setStockQuantity(stockQuantity);
        }

        if (detailImages != null && !detailImages.isEmpty()) {
            List<String> detailImageUrls = detailImages.stream().map(detailFile -> {
                try {
                    return storageService.save(detailFile);
                } catch (Exception e) {
                    throw new RuntimeException("Could not upload detail file: " + detailFile.getOriginalFilename());
                }
            }).collect(Collectors.toList());
            product.setDetailImageUrls(detailImageUrls);
        }

        if (keyFeatures != null) {
            product.setKeyFeatures(keyFeatures);
        }

        if (techSpecsJson != null && !techSpecsJson.isEmpty()) {
            try {
                ObjectMapper mapper = new ObjectMapper();
                Map<String, String> techSpecs = mapper.readValue(techSpecsJson,
                        new TypeReference<Map<String, String>>() {});
                product.setTechSpecs(techSpecs);
            } catch (Exception e) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Invalid techSpecs JSON format"));
            }
        }

        productService.save(product);

        return ResponseEntity.ok(new MessageResponse("Product created successfully!"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateProduct(@PathVariable("id") Long id,
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam(value = "image", required = false) MultipartFile file,
            @RequestParam(value = "detailImages", required = false) List<MultipartFile> detailImages,
            @RequestParam(value = "detailImageUrls", required = false) List<String> detailImageUrls,
            @RequestParam(value = "category", defaultValue = "All") String category,
            @RequestParam(value = "stockQuantity", required = false) Integer stockQuantity,
            @RequestParam(value = "keyFeatures", required = false) List<String> keyFeatures,
            @RequestParam(value = "techSpecs", required = false) String techSpecsJson) {

        System.out.println("DEBUG: updateProduct called. ID: " + id);
        if (detailImages != null) {
            System.out.println("DEBUG: new detailImages size: " + detailImages.size());
        } else {
            System.out.println("DEBUG: new detailImages is NULL");
        }
        if (detailImageUrls != null) {
            System.out.println("DEBUG: kept detailImageUrls size: " + detailImageUrls.size());
        }

        Optional<Product> productData = productService.findById(id);

        if (productData.isPresent()) {
            Product _product = productData.get();
            _product.setName(name);
            _product.setDescription(description);
            _product.setPrice(price);
            _product.setCategory(category);

            if (stockQuantity != null) {
                _product.setStockQuantity(stockQuantity);
            }

            if (file != null) {
                try {
                    String imageUrl = storageService.save(file);
                    _product.setImageUrl(imageUrl);
                } catch (Exception e) {
                    return ResponseEntity.status(HttpStatus.EXPECTATION_FAILED).body(
                            new MessageResponse("Could not upload the file: " + file.getOriginalFilename() + "!"));
                }
            }

            // Handle Detail Images
            List<String> finalDetailImageUrls = new java.util.ArrayList<>();

            // 1. Add kept existing images (normalize absolute URLs back to filenames)
            if (detailImageUrls != null) {
                for (String url : detailImageUrls) {
                    if (url != null && url.startsWith("http")) {
                        // Extract just the filename from the full URL
                        String filename = url.substring(url.lastIndexOf("/") + 1);
                        finalDetailImageUrls.add(filename);
                    } else {
                        finalDetailImageUrls.add(url);
                    }
                }
            }

            // 2. Add new uploaded images
            if (detailImages != null && !detailImages.isEmpty()) {
                List<String> newDetailImageUrls = detailImages.stream().map(detailFile -> {
                    try {
                        return storageService.save(detailFile);
                    } catch (Exception e) {
                        throw new RuntimeException("Could not upload detail file: " + detailFile.getOriginalFilename());
                    }
                }).collect(Collectors.toList());
                finalDetailImageUrls.addAll(newDetailImageUrls);
            }

            _product.setDetailImageUrls(finalDetailImageUrls);

            // Always update keyFeatures (empty list if none sent, so clearing works)
            _product.setKeyFeatures(keyFeatures != null ? keyFeatures : new java.util.ArrayList<>());

            // Always update techSpecs (empty map if none sent, so clearing works)
            if (techSpecsJson != null && !techSpecsJson.isEmpty()) {
                try {
                    ObjectMapper mapper = new ObjectMapper();
                    Map<String, String> techSpecs = mapper.readValue(techSpecsJson,
                            new TypeReference<Map<String, String>>() {});
                    _product.setTechSpecs(techSpecs);
                } catch (Exception e) {
                    return ResponseEntity.badRequest()
                            .body(new MessageResponse("Invalid techSpecs JSON format"));
                }
            } else {
                _product.setTechSpecs(new java.util.HashMap<>());
            }

            productService.save(_product);
            return ResponseEntity.ok(new MessageResponse("Product updated successfully!"));
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteProduct(@PathVariable("id") Long id) {
        try {
            productService.deleteById(id);
            return ResponseEntity.ok(new MessageResponse("Product deleted successfully!"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Cannot delete product: " + e.getMessage()));
        }
    }
}
