package dev.capa.grindfuel.core.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record MealLogDto(
        UUID id,
        LocalDate date,
        String mealType,
        UUID foodId,
        String foodName,
        String foodSource,
        BigDecimal grams,
        BigDecimal kcal,
        BigDecimal proteinG,
        BigDecimal carbsG,
        BigDecimal fatG,
        String rawInput,
        boolean aiParsed
) {
}
