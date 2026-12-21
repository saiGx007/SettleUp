package com.settleup.controller;

import com.settleup.dto.Dtos.*;
import com.settleup.entity.User;
import com.settleup.security.JwtService;
import com.settleup.service.AuthService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController @RequestMapping("/api/auth") @RequiredArgsConstructor
public class AuthController {
    private final AuthService auth;
    private final JwtService jwt;

    @PostMapping("/register")
    public UserDto register(@Valid @RequestBody RegisterReq r) {
        return UserDto.of(auth.register(r));
    }

    /** Issues the JWT as an HttpOnly, SameSite=Strict cookie. The token never touches JavaScript. */
    @PostMapping("/login")
    public UserDto login(@Valid @RequestBody LoginReq r, HttpServletResponse res) {
        User u = auth.authenticate(r);
        res.addHeader(HttpHeaders.SET_COOKIE, jwt.cookie(jwt.generateToken(u.getEmail())).toString());
        return UserDto.of(u);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse res) {
        res.addHeader(HttpHeaders.SET_COOKIE, jwt.clearCookie().toString());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public UserDto me(Authentication a) {
        return UserDto.of(auth.byEmail(a.getName()));
    }
}
