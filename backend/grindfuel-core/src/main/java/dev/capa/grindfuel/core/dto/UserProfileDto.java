package dev.capa.grindfuel.core.dto;

import java.math.BigDecimal;

public record UserProfileDto(
        Integer age,
        BigDecimal heightCm,
        BigDecimal weightKg,
        String sex,
        String activityLevel,
        String goal,
        Integer targetKcal,
        Integer targetProteinG,
        Integer targetCarbsG,
        Integer targetFatG,
        Integer targetWaterMl
) {
}
