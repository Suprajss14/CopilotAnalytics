package com.example.demo.controller;

import com.example.demo.entity.PasswordResetToken;
import com.example.demo.entity.User;
import com.example.demo.repository.PasswordResetTokenRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtils;
import com.example.demo.security.UserDetailsImpl;
import com.example.demo.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.example.demo.entity.AllowedUser;
import com.example.demo.repository.AllowedUserRepository;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordResetTokenRepository tokenRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    EmailService emailService;

    @Autowired
    AllowedUserRepository allowedUserRepository;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody Map<String, String> loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.get("employeeId"), loginRequest.get("password")));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        return ResponseEntity.ok(Map.of(
                "token", jwt,
                "email", userDetails.getEmail() != null ? userDetails.getEmail() : "",
                "employeeId", userDetails.getUsername(),
                "isAdmin", isAdmin));
    }

    @PostMapping("/verify-employee")
    public ResponseEntity<?> verifyEmployee(@RequestBody Map<String, String> request) {
        String employeeId = request.get("employeeId");
        if (employeeId == null || employeeId.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Employee ID is required."));
        }

        Optional<AllowedUser> allowedUserOpt = allowedUserRepository.findByEmployeeId(employeeId);
        if (allowedUserOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error",
                    "Employee ID not authorized. Please wait for Admin to upload the database."));
        }

        return ResponseEntity.ok(Map.of("message", "Employee ID verified."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String employeeId = request.get("employeeId");
        String inputEmail = request.get("email");

        if (employeeId == null || employeeId.trim().isEmpty() || inputEmail == null || inputEmail.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Employee ID and Email are required."));
        }

        boolean isAdmin = false;

        Optional<AllowedUser> allowedUserOpt = allowedUserRepository.findByEmployeeId(employeeId);
        if (allowedUserOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error",
                    "Employee ID not authorized for registration. Please wait for Admin to upload the database."));
        }

        boolean finalIsAdmin = isAdmin;
        User user = userRepository.findByEmployeeId(employeeId).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmployeeId(employeeId);
            newUser.setEmail(inputEmail);
            newUser.setAdmin(finalIsAdmin);
            // set a random password for new user, they will reset it
            newUser.setPassword(encoder.encode(UUID.randomUUID().toString()));
            return userRepository.save(newUser);
        });

        // Ensure the newly provided email is saved to the user record
        user.setEmail(inputEmail);
        userRepository.save(user);

        // Invalidate old tokens
        tokenRepository.deleteByUser(user);

        // Generate new token
        String tokenStr = UUID.randomUUID().toString();
        PasswordResetToken token = new PasswordResetToken();
        token.setToken(tokenStr);
        token.setUser(user);
        token.setExpiryDate(LocalDateTime.now().plusHours(24));
        tokenRepository.save(token);

        System.out.println("DEBUG GENERATED TOKEN: " + tokenStr);

        try {
            emailService.sendPasswordResetEmail(user.getEmail(), tokenStr);
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("EMAIL ERROR TRACE: " + e.getMessage());
            tokenRepository.delete(token); // rollback token
            return ResponseEntity.badRequest().body(Map.of("error", "Email failed to send: " + e.getMessage()));
        }

        return ResponseEntity.ok(Map.of("message", "Reset link sent to your email."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String tokenStr = request.get("token");
        String newPassword = request.get("password");

        // Aggressively trim any weird whitespace Mailtrap might insert into links
        if (tokenStr != null) {
            tokenStr = tokenStr.trim();
        }

        System.out.println("DEBUG: Incoming reset token -> '" + tokenStr + "'");

        Optional<PasswordResetToken> tokenOpt = tokenRepository.findByToken(tokenStr);

        if (tokenOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid token."));
        }

        PasswordResetToken token = tokenOpt.get();
        if (token.getExpiryDate().isBefore(LocalDateTime.now())) {
            tokenRepository.delete(token);
            return ResponseEntity.badRequest().body(Map.of("error", "Token expired."));
        }

        User user = token.getUser();
        user.setPassword(encoder.encode(newPassword));
        userRepository.save(user);

        tokenRepository.delete(token);

        return ResponseEntity.ok(Map.of("message", "Password set successfully! You can now login."));
    }
}
