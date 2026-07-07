package dev.capa.grindfuel.core.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

public record CreatePantryRequest(
        @NotNull UUID foodId,
        BigDecimal quantity,
        BigDecimal packageWeightG,
        boolean infinite,
        BigDecimal lowThreshold
) {
}
