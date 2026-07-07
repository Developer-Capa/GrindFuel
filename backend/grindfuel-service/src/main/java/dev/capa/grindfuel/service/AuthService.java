package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.entity.RefreshToken;
import dev.capa.grindfuel.core.entity.User;
import dev.capa.grindfuel.persistence.repository.RefreshTokenRepository;
import dev.capa.grindfuel.persistence.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(UserRepository userRepository, RefreshTokenRepository refreshTokenRepository) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Transactional
    public User findOrCreateUser(String googleSub) {
        return userRepository.findByGoogleSub(googleSub)
                .map(user -> {
                    user.setLastLogin(Instant.now());
                    return userRepository.save(user);
                })
                .orElseGet(() -> {
                    User newUser = new User(UUID.randomUUID(), googleSub);
                    newUser.setLastLogin(Instant.now());
                    return userRepository.save(newUser);
                });
    }

    @Transactional
    public String createRefreshToken(UUID userId, long ttlSeconds) {
        String rawToken = generateSecureToken();
        String tokenHash = hashToken(rawToken);

        RefreshToken refreshToken = new RefreshToken(
                UUID.randomUUID(),
                userId,
                tokenHash,
                Instant.now().plusSeconds(ttlSeconds)
        );
        refreshTokenRepository.save(refreshToken);

        return rawToken;
    }

    @Transactional
    public Optional<UUID> validateRefreshToken(String rawToken) {
        String tokenHash = hashToken(rawToken);
        return refreshTokenRepository.findByTokenHashAndRevokedFalse(tokenHash)
                .filter(rt -> !rt.isExpired())
                .map(rt -> {
                    rt.setRevoked(true);
                    refreshTokenRepository.save(rt);
                    return rt.getUserId();
                });
    }

    @Transactional
    public void revokeAllTokens(UUID userId) {
        refreshTokenRepository.revokeAllByUserId(userId);
    }

    private String generateSecureToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}
