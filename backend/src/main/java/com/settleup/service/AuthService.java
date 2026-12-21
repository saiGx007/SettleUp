package com.settleup.service;

import com.settleup.dto.Dtos.*;
import com.settleup.entity.User;
import com.settleup.exception.GlobalExceptionHandler.ApiException;
import com.settleup.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service @RequiredArgsConstructor
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;

    @Transactional
    public User register(RegisterReq r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmail(email)) throw new ApiException(409, "Email already registered");
        User u = new User();
        u.setName(r.name().trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(r.password()));
        return users.save(u);
    }

    public User authenticate(LoginReq r) {
        return users.findByEmail(r.email().trim().toLowerCase())
                .filter(u -> encoder.matches(r.password(), u.getPassword()))
                .orElseThrow(() -> new ApiException(401, "Invalid email or password"));
    }

    public User byEmail(String email) {
        return users.findByEmail(email).orElseThrow(() -> new ApiException(401, "Not signed in"));
    }
}
