package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.CreatePantryRequest;
import dev.capa.grindfuel.core.dto.PantryItemDto;
import dev.capa.grindfuel.service.PantryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/pantry")
public class PantryController {

    private final PantryService pantryService;

    public PantryController(PantryService pantryService) {
        this.pantryService = pantryService;
    }

    @GetMapping
    public ResponseEntity<List<PantryItemDto>> getPantry(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(pantryService.getPantry(userId));
    }

    @PostMapping
    public ResponseEntity<PantryItemDto> addToPantry(Authentication authentication,
                                                     @Valid @RequestBody CreatePantryRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(pantryService.addToPantry(userId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PantryItemDto> updatePantryItem(Authentication authentication,
                                                          @PathVariable UUID id,
                                                          @Valid @RequestBody CreatePantryRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(pantryService.updatePantryItem(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removePantryItem(Authentication authentication, @PathVariable UUID id) {
        UUID userId = (UUID) authentication.getPrincipal();
        pantryService.removePantryItem(userId, id);
        return ResponseEntity.noContent().build();
    }
}
