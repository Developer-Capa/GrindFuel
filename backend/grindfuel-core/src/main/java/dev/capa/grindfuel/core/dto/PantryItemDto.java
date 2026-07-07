package dev.capa.grindfuel.core.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record PantryItemDto(
        UUID id,
        UUID foodId,
        String foodName,
        BigDecimal quantity,
        BigDecimal packageWeightG,
        boolean infinite,
        BigDecimal lowThreshold
) {
}
