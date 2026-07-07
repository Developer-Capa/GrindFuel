package dev.capa.grindfuel.ai;

import dev.capa.grindfuel.ai.dto.MealSuggestResponse;
import dev.capa.grindfuel.core.dto.MacroBudgetDto;
import dev.capa.grindfuel.core.entity.PantryItem;
import dev.capa.grindfuel.core.entity.UserPreference;
import dev.capa.grindfuel.persistence.repository.FoodRepository;
import dev.capa.grindfuel.persistence.repository.PantryItemRepository;
import dev.capa.grindfuel.persistence.repository.UserPreferenceRepository;
import dev.capa.grindfuel.service.MealService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class MealSuggestionService {

    private static final Logger log = LoggerFactory.getLogger(MealSuggestionService.class);

    private final GeminiClient geminiClient;
    private final MealService mealService;
    private final PantryItemRepository pantryRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final FoodRepository foodRepository;

    public MealSuggestionService(GeminiClient geminiClient, MealService mealService,
                                  PantryItemRepository pantryRepository,
                                  UserPreferenceRepository preferenceRepository,
                                  FoodRepository foodRepository) {
        this.geminiClient = geminiClient;
        this.mealService = mealService;
        this.pantryRepository = pantryRepository;
        this.preferenceRepository = preferenceRepository;
        this.foodRepository = foodRepository;
    }

    public MealSuggestResponse suggestMeal(UUID userId, String mealType, LocalDate date) {
        MacroBudgetDto budget = mealService.getBudget(userId, date);
        String pantryContext = buildPantryContext(userId);
        String preferencesContext = buildPreferencesContext(userId);

        String prompt = buildSuggestionPrompt(budget, pantryContext, preferencesContext, mealType);

        try {
            return geminiClient.generateAndParse(prompt, MealSuggestResponse.class);
        } catch (Exception e) {
            log.error("Failed to get meal suggestion", e);
            return new MealSuggestResponse(List.of());
        }
    }

    private String buildPantryContext(UUID userId) {
        List<PantryItem> pantry = pantryRepository.findByUserId(userId);
        if (pantry.isEmpty()) return "Dispensa vuota.";

        StringBuilder sb = new StringBuilder();
        for (PantryItem item : pantry) {
            foodRepository.findById(item.getFoodId()).ifPresent(food ->
                    sb.append("- ").append(food.getName())
                            .append(item.isInfinite() ? " (∞)" : " (qty: " + item.getQuantity() + ")")
                            .append("\n")
            );
        }
        return sb.toString();
    }

    private String buildPreferencesContext(UUID userId) {
        List<UserPreference> prefs = preferenceRepository.findByUserId(userId);
        if (prefs.isEmpty()) return "Nessuna preferenza/restrizione.";

        return prefs.stream()
                .map(p -> "- [" + p.getCategory().toDbValue() + "] " + p.getPreferenceText())
                .reduce("", (a, b) -> a + "\n" + b);
    }

    private String buildSuggestionPrompt(MacroBudgetDto budget, String pantry,
                                          String preferences, String mealType) {
        return """
                Sei un nutrizionista esperto italiano. Devi suggerire un pasto.
                
                BUDGET MACRO RIMASTO OGGI:
                - Kcal: %s
                - Proteine: %sg
                - Carboidrati: %sg
                - Grassi: %sg
                
                DISPENSA DISPONIBILE:
                %s
                
                PREFERENZE UTENTE (NON proporre questi alimenti/combinazioni):
                %s
                
                PASTO DA SUGGERIRE: %s
                
                REGOLE:
                1. Suggerisci 2-3 opzioni concrete con grammature esatte
                2. Ogni opzione deve rientrare nel budget macro
                3. Usa SOLO alimenti dalla dispensa se possibile
                4. Se la dispensa non basta, puoi suggerire alimenti esterni segnalando "needs_purchase": true
                5. Rispetta TUTTE le preferenze negative
                
                RISPONDI con JSON:
                {
                  "suggestions": [
                    {
                      "name": "string",
                      "items": [{"food_name": "string", "grams": number, "from_pantry": boolean}],
                      "total_kcal": number,
                      "total_protein_g": number,
                      "total_carbs_g": number,
                      "total_fat_g": number,
                      "needs_purchase": boolean
                    }
                  ]
                }
                """.formatted(
                budget.remainingKcal() != null ? budget.remainingKcal() : "N/A",
                budget.remainingProteinG() != null ? budget.remainingProteinG() : "N/A",
                budget.remainingCarbsG() != null ? budget.remainingCarbsG() : "N/A",
                budget.remainingFatG() != null ? budget.remainingFatG() : "N/A",
                pantry, preferences, mealType
        );
    }
}
