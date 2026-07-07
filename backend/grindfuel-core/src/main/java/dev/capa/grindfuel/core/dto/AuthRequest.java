package dev.capa.grindfuel.core.dto;

import jakarta.validation.constraints.NotBlank;

public record AuthRequest(
        @NotBlank String idToken
) {
}
