package dev.capa.grindfuel.ai.dto;

import java.math.BigDecimal;
import java.util.List;

public record MealParseResponse(
        List<ParsedFoodItem> parsedItems,
        BigDecimal totalKcal,
        BigDecimal totalProteinG,
        BigDecimal totalCarbsG,
        BigDecimal totalFatG
) {
}
