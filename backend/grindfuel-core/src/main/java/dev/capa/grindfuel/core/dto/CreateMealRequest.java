package dev.capa.grindfuel.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CreateMealRequest(
        @NotNull LocalDate date,
        @NotBlank String mealType,
        @NotNull UUID foodId,
        @NotNull @Positive BigDecimal grams
) {
}
