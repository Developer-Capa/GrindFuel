package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.CreatePreferenceRequest;
import dev.capa.grindfuel.core.dto.PreferenceDto;
import dev.capa.grindfuel.service.PreferenceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/preferences")
public class PreferenceController {

    private final PreferenceService preferenceService;

    public PreferenceController(PreferenceService preferenceService) {
        this.preferenceService = preferenceService;
    }

    @GetMapping
    public ResponseEntity<List<PreferenceDto>> getPreferences(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(preferenceService.getPreferences(userId));
    }

    @PostMapping
    public ResponseEntity<PreferenceDto> addPreference(Authentication authentication,
                                                       @Valid @RequestBody CreatePreferenceRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(preferenceService.addPreference(userId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removePreference(Authentication authentication, @PathVariable UUID id) {
        UUID userId = (UUID) authentication.getPrincipal();
        preferenceService.removePreference(userId, id);
        return ResponseEntity.noContent().build();
    }
}
