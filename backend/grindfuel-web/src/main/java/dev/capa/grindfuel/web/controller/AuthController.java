package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.AuthRequest;
import dev.capa.grindfuel.core.dto.AuthResponse;
import dev.capa.grindfuel.core.dto.RefreshRequest;
import dev.capa.grindfuel.core.entity.User;
import dev.capa.grindfuel.service.AuthService;
import dev.capa.grindfuel.web.config.JwtProperties;
import dev.capa.grindfuel.web.security.GoogleTokenVerifier;
import dev.capa.grindfuel.web.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final GoogleTokenVerifier googleTokenVerifier;
    private final JwtProperties jwtProperties;

    public AuthController(AuthService authService, JwtService jwtService,
                          GoogleTokenVerifier googleTokenVerifier, JwtProperties jwtProperties) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.googleTokenVerifier = googleTokenVerifier;
        this.jwtProperties = jwtProperties;
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> loginWithGoogle(@Valid @RequestBody AuthRequest request) {
        return googleTokenVerifier.verifyAndGetSub(request.idToken())
                .map(googleSub -> {
                    User user = authService.findOrCreateUser(googleSub);
                    String accessToken = jwtService.generateAccessToken(user.getId());
                    String refreshToken = authService.createRefreshToken(
                            user.getId(), jwtProperties.refreshTokenTtl());
                    return ResponseEntity.ok(new AuthResponse(
                            accessToken, refreshToken, jwtProperties.accessTokenTtl()));
                })
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshRequest request) {
        return authService.validateRefreshToken(request.refreshToken())
                .map(userId -> {
                    String accessToken = jwtService.generateAccessToken(userId);
                    String newRefreshToken = authService.createRefreshToken(
                            userId, jwtProperties.refreshTokenTtl());
                    return ResponseEntity.ok(new AuthResponse(
                            accessToken, newRefreshToken, jwtProperties.accessTokenTtl()));
                })
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof UUID userId) {
            authService.revokeAllTokens(userId);
        }
        return ResponseEntity.noContent().build();
    }
}
