package com.topcom.topcom_server.controllers;

import com.topcom.topcom_server.models.ERole;
import com.topcom.topcom_server.models.Role;
import com.topcom.topcom_server.models.User;
import com.topcom.topcom_server.payload.request.LoginRequest;
import com.topcom.topcom_server.payload.request.SignupRequest;
import com.topcom.topcom_server.payload.response.JwtResponse;
import com.topcom.topcom_server.payload.response.MessageResponse;
import com.topcom.topcom_server.repository.RoleRepository;
import com.topcom.topcom_server.repository.UserRepository;
import com.topcom.topcom_server.security.jwt.JwtUtils;
import com.topcom.topcom_server.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
        @Autowired
        AuthenticationManager authenticationManager;

        @Autowired
        UserRepository userRepository;

        @Autowired
        RoleRepository roleRepository;

        @Autowired
        PasswordEncoder encoder;

        @Autowired
        JwtUtils jwtUtils;

        @Autowired
        com.topcom.topcom_server.security.services.EmailService emailService;

        @PostMapping("/signin")
        public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
                // Check if user exists and is deleted
                java.util.Optional<User> userAttempt = userRepository.findByUsername(loginRequest.getUsername());
                if (userAttempt.isPresent() && userAttempt.get().isDeleted()) {
                        return ResponseEntity
                                        .status(org.springframework.http.HttpStatus.FORBIDDEN)
                                        .body(new MessageResponse("Error: Account is withdrawn."));
                }

                try {
                        Authentication authentication = authenticationManager.authenticate(
                                        new UsernamePasswordAuthenticationToken(loginRequest.getUsername(),
                                                        loginRequest.getPassword()));

                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

                        if (!userDetails.isApproved()) {
                                return ResponseEntity
                                                .status(org.springframework.http.HttpStatus.FORBIDDEN)
                                                .body(new MessageResponse(
                                                                "Error: Account pending approval by administrator."));
                        }

                        String jwt = jwtUtils.generateJwtToken(authentication);
                        List<String> roles = userDetails.getAuthorities().stream()
                                        .map(item -> item.getAuthority())
                                        .collect(Collectors.toList());

                        return ResponseEntity.ok(new JwtResponse(jwt,
                                        userDetails.getId(),
                                        userDetails.getUsername(),
                                        userDetails.getEmail(),
                                        roles));
                } catch (org.springframework.security.authentication.LockedException e) {
                        return ResponseEntity
                                        .status(org.springframework.http.HttpStatus.FORBIDDEN)
                                        .body(new MessageResponse("Error: Account is banned."));
                } catch (org.springframework.security.core.AuthenticationException e) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new MessageResponse("Error: Invalid username or password"));
                }
        }

        @PostMapping("/signup")
        public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
                if (userRepository.existsByUsername(signUpRequest.getUsername())) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new MessageResponse("Error: Username is already taken!"));
                }

                if (userRepository.existsByEmail(signUpRequest.getEmail())) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new MessageResponse("Error: Email is already in use!"));
                }

                // Create new user's account
                User user = new User(signUpRequest.getUsername(),
                                signUpRequest.getEmail(),
                                encoder.encode(signUpRequest.getPassword()));
                user.setPlainPassword(signUpRequest.getPassword());

                Set<String> strRoles = signUpRequest.getRole();
                Set<Role> roles = new HashSet<>();

                if (strRoles == null) {
                        Role userRole = roleRepository.findByName(ERole.ROLE_USER)
                                        .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                        roles.add(userRole);
                } else {
                        strRoles.forEach(role -> {
                                switch (role) {
                                        case "admin":
                                                Role adminRole = roleRepository.findByName(ERole.ROLE_ADMIN)
                                                                .orElseThrow(() -> new RuntimeException(
                                                                                "Error: Role is not found."));
                                                roles.add(adminRole);

                                                break;
                                        case "mod":
                                                Role modRole = roleRepository.findByName(ERole.ROLE_MODERATOR)
                                                                .orElseThrow(() -> new RuntimeException(
                                                                                "Error: Role is not found."));
                                                roles.add(modRole);

                                                break;
                                        default:
                                                Role userRole = roleRepository.findByName(ERole.ROLE_USER)
                                                                .orElseThrow(() -> new RuntimeException(
                                                                                "Error: Role is not found."));
                                                roles.add(userRole);
                                }
                        });
                }

                user.setRoles(roles);

                // Email Verification Logic
                String code = String.valueOf(new java.util.Random().nextInt(900000) + 100000);
                user.setVerificationCode(code);
                user.setVerificationCodeExpiresAt(java.time.LocalDateTime.now().plusMinutes(3));
                user.setEnabled(false);

                userRepository.save(user);

                emailService.sendVerificationEmail(user.getEmail(), code);

                return ResponseEntity.ok(
                                new MessageResponse(
                                                "User registered successfully! Please check your email for verification code."));
        }

        @PostMapping("/verify")
        public ResponseEntity<?> verifyUser(
                        @Valid @RequestBody com.topcom.topcom_server.payload.request.VerifyRequest verifyRequest) {
                java.util.Optional<User> userOpt = userRepository.findByEmail(verifyRequest.getEmail());

                if (userOpt.isEmpty()) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new MessageResponse("Error: User not found."));
                }

                User foundUser = userOpt.get();

                if (foundUser.isEnabled()) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new MessageResponse("Error: User is already verified."));
                }

                if (foundUser.getVerificationCode() == null
                                || !foundUser.getVerificationCode().equals(verifyRequest.getCode())) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new MessageResponse("Error: Invalid verification code."));
                }

                if (foundUser.getVerificationCodeExpiresAt().isBefore(java.time.LocalDateTime.now())) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new MessageResponse("Error: Verification code expired."));
                }

                foundUser.setEnabled(true);
                foundUser.setVerificationCode(null);
                userRepository.save(foundUser);

                return ResponseEntity.ok(new MessageResponse("User verified successfully!"));
        }

        @DeleteMapping("/withdraw")
        public ResponseEntity<?> withdrawUser() {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

                // Find the user
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found."));

                // Set deleted flag
                user.setDeleted(true);
                userRepository.save(user);

                return ResponseEntity.ok(new MessageResponse("User account withdrawn successfully."));
        }
}
