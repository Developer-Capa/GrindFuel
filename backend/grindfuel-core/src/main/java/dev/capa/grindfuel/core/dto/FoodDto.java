package dev.capa.grindfuel.core.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record FoodDto(
        UUID id,
        String name,
        String barcode,
        BigDecimal kcal100g,
        BigDecimal protein100g,
        BigDecimal carbs100g,
        BigDecimal fat100g,
        BigDecimal fiber100g,
        String source
) {
}
