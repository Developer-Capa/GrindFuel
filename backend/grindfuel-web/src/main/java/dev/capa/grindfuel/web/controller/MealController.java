package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.CreateMealRequest;
import dev.capa.grindfuel.core.dto.MacroBudgetDto;
import dev.capa.grindfuel.core.dto.MealLogDto;
import dev.capa.grindfuel.core.dto.UpdateMealRequest;
import dev.capa.grindfuel.service.MealService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/meals")
public class MealController {

    private final MealService mealService;

    public MealController(MealService mealService) {
        this.mealService = mealService;
    }

    @GetMapping
    public ResponseEntity<List<MealLogDto>> getMealsByDate(Authentication authentication,
                                                           @RequestParam LocalDate date) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(mealService.getMealsByDate(userId, date));
    }

    @PostMapping
    public ResponseEntity<MealLogDto> createMeal(Authentication authentication,
                                                  @Valid @RequestBody CreateMealRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(mealService.createMeal(userId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeal(Authentication authentication, @PathVariable UUID id) {
        UUID userId = (UUID) authentication.getPrincipal();
        mealService.deleteMeal(userId, id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<MealLogDto> updateMeal(Authentication authentication,
                                                  @PathVariable UUID id,
                                                  @Valid @RequestBody UpdateMealRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(mealService.updateMeal(userId, id, request));
    }

    @GetMapping("/budget")
    public ResponseEntity<MacroBudgetDto> getBudget(Authentication authentication,
                                                    @RequestParam LocalDate date) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(mealService.getBudget(userId, date));
    }
}
