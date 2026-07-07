package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.persistence.repository.MealLogRepository;
import dev.capa.grindfuel.persistence.repository.PantryItemRepository;
import dev.capa.grindfuel.persistence.repository.UserPreferenceRepository;
import dev.capa.grindfuel.persistence.repository.UserProfileRepository;
import dev.capa.grindfuel.persistence.repository.UserRepository;
import dev.capa.grindfuel.persistence.repository.WeightEntryRepository;
import dev.capa.grindfuel.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final UserRepository userRepository;
    private final AuthService authService;

    public AccountController(UserRepository userRepository, AuthService authService) {
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @DeleteMapping
    @Transactional
    public ResponseEntity<Void> deleteAccount(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        authService.revokeAllTokens(userId);
        userRepository.deleteById(userId); // CASCADE deletes all related data
        return ResponseEntity.noContent().build();
    }
}
