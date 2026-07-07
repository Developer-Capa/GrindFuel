package dev.capa.grindfuel.ai.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;
import java.util.UUID;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ParsedFoodItem(
        String foodName,
        BigDecimal grams,
        boolean estimated,
        String notes,
        // Arricchito dopo lookup nel food DB
        UUID foodId,
        BigDecimal kcal,
        BigDecimal proteinG,
        BigDecimal carbsG,
        BigDecimal fatG,
        String source
) {
    /** Costruttore per il risultato raw dall'AI (senza macros) */
    public ParsedFoodItem(String foodName, BigDecimal grams, boolean estimated, String notes) {
        this(foodName, grams, estimated, notes, null, null, null, null, null, null);
    }

    /** Costruttore con macros arricchiti dal food DB */
    public ParsedFoodItem withNutrients(UUID foodId, BigDecimal kcal, BigDecimal proteinG,
                                         BigDecimal carbsG, BigDecimal fatG, String source) {
        return new ParsedFoodItem(foodName, grams, estimated, notes, foodId, kcal, proteinG, carbsG, fatG, source);
    }
}
