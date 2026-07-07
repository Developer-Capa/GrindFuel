package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.UserProfileDto;
import dev.capa.grindfuel.service.ProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public ResponseEntity<UserProfileDto> getProfile(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(profileService.getProfile(userId));
    }

    @PutMapping
    public ResponseEntity<UserProfileDto> updateProfile(Authentication authentication,
                                                        @RequestBody UserProfileDto dto) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(profileService.updateProfile(userId, dto));
    }
}
