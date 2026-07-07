package dev.capa.grindfuel.ai.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MealSuggestResponse(
        List<Suggestion> suggestions
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Suggestion(
            String name,
            List<SuggestionItem> items,
            BigDecimal totalKcal,
            BigDecimal totalProteinG,
            BigDecimal totalCarbsG,
            BigDecimal totalFatG,
            boolean needsPurchase
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record SuggestionItem(
            String foodName,
            BigDecimal grams,
            boolean fromPantry
    ) {}
}
