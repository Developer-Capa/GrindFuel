package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.ai.MealParsingService;
import dev.capa.grindfuel.ai.MealSuggestionService;
import dev.capa.grindfuel.ai.dto.MealParseResponse;
import dev.capa.grindfuel.ai.dto.MealSuggestResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/meals")
public class AiController {

    private final MealParsingService mealParsingService;
    private final MealSuggestionService mealSuggestionService;

    public AiController(MealParsingService mealParsingService, MealSuggestionService mealSuggestionService) {
        this.mealParsingService = mealParsingService;
        this.mealSuggestionService = mealSuggestionService;
    }

    @PostMapping("/parse")
    public ResponseEntity<MealParseResponse> parseMeal(Authentication authentication,
                                                        @Valid @RequestBody ParseRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        MealParseResponse response = mealParsingService.parseMeal(userId, request.text());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/suggest")
    public ResponseEntity<MealSuggestResponse> suggestMeal(Authentication authentication,
                                                            @Valid @RequestBody SuggestRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        MealSuggestResponse response = mealSuggestionService.suggestMeal(
                userId, request.mealType(), request.date());
        return ResponseEntity.ok(response);
    }

    record ParseRequest(@NotBlank String text) {}
    record SuggestRequest(@NotBlank String mealType, @NotNull LocalDate date) {}
}
