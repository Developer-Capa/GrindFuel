package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.CreateFoodRequest;
import dev.capa.grindfuel.core.dto.FoodDto;
import dev.capa.grindfuel.service.FoodService;
import dev.capa.grindfuel.service.fooddb.FoodSearchService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/foods")
public class FoodController {

    private final FoodService foodService;
    private final FoodSearchService foodSearchService;

    public FoodController(FoodService foodService, FoodSearchService foodSearchService) {
        this.foodService = foodService;
        this.foodSearchService = foodSearchService;
    }

    @GetMapping("/search")
    public ResponseEntity<List<FoodDto>> searchFoods(Authentication authentication, @RequestParam String q) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(foodSearchService.search(q, userId));
    }

    @GetMapping("/barcode/{ean}")
    public ResponseEntity<FoodDto> lookupBarcode(@PathVariable String ean) {
        return foodSearchService.lookupBarcode(ean)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoodDto> getFood(@PathVariable UUID id) {
        return ResponseEntity.ok(foodService.getFood(id));
    }

    @PostMapping
    public ResponseEntity<FoodDto> createFood(Authentication authentication,
                                              @Valid @RequestBody CreateFoodRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(foodService.createFood(userId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FoodDto> updateFood(Authentication authentication,
                                              @PathVariable UUID id,
                                              @Valid @RequestBody CreateFoodRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(foodService.updateFood(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFood(Authentication authentication, @PathVariable UUID id) {
        UUID userId = (UUID) authentication.getPrincipal();
        foodService.deleteFood(userId, id);
        return ResponseEntity.noContent().build();
    }
}
