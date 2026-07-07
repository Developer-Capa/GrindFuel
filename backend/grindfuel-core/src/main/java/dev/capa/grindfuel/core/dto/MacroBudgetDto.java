package dev.capa.grindfuel.core.dto;

import java.math.BigDecimal;

public record MacroBudgetDto(
        Integer targetKcal,
        Integer targetProteinG,
        Integer targetCarbsG,
        Integer targetFatG,
        BigDecimal consumedKcal,
        BigDecimal consumedProteinG,
        BigDecimal consumedCarbsG,
        BigDecimal consumedFatG,
        BigDecimal remainingKcal,
        BigDecimal remainingProteinG,
        BigDecimal remainingCarbsG,
        BigDecimal remainingFatG
) {
}
