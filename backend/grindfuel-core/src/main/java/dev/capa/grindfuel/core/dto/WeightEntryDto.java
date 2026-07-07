package dev.capa.grindfuel.core.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record WeightEntryDto(
        LocalDate date,
        BigDecimal weightKg
) {
}
