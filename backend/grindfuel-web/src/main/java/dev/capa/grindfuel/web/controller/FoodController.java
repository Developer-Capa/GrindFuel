package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.CreateFoodRequest;
import dev.capa.grindfuel.core.dto.FoodDto;
import dev.capa.grindfuel.service.FoodService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/foods")
public class FoodController {

    private final FoodService foodService;

    public FoodController(FoodService foodService) {
        this.foodService = foodService;
    }

    @GetMapping("/search")
    public ResponseEntity<Page<FoodDto>> searchFoods(@RequestParam String q, Pageable pageable) {
        return ResponseEntity.ok(foodService.searchFoods(q, pageable));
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
}
