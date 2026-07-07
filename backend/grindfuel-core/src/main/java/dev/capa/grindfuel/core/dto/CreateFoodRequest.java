package dev.capa.grindfuel.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record CreateFoodRequest(
        @NotBlank String name,
        String barcode,
        @NotNull @PositiveOrZero BigDecimal kcal100g,
        @NotNull @PositiveOrZero BigDecimal protein100g,
        @NotNull @PositiveOrZero BigDecimal carbs100g,
        @NotNull @PositiveOrZero BigDecimal fat100g,
        @PositiveOrZero BigDecimal fiber100g
) {
}
