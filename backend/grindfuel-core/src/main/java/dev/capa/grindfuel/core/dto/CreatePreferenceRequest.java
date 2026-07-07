package dev.capa.grindfuel.core.dto;

import jakarta.validation.constraints.NotBlank;

public record CreatePreferenceRequest(
        @NotBlank String preferenceText,
        @NotBlank String category
) {
}
