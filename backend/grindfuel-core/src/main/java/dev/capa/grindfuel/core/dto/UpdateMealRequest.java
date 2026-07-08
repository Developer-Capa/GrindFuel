package dev.capa.grindfuel.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.UUID;

public record UpdateMealRequest(
        @NotNull UUID foodId,
        @NotBlank String mealType,
        @NotNull @Positive BigDecimal grams
) {
}
