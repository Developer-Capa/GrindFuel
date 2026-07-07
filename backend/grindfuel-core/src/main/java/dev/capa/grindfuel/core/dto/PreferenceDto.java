package dev.capa.grindfuel.core.dto;

import java.util.UUID;

public record PreferenceDto(
        UUID id,
        String preferenceText,
        String category
) {
}
