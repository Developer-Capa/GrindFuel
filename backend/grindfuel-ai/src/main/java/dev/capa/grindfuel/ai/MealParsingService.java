package dev.capa.grindfuel.ai;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.capa.grindfuel.ai.dto.MealParseResponse;
import dev.capa.grindfuel.ai.dto.ParsedFoodItem;
import dev.capa.grindfuel.core.dto.FoodDto;
import dev.capa.grindfuel.core.entity.PantryItem;
import dev.capa.grindfuel.persistence.repository.FoodRepository;
import dev.capa.grindfuel.persistence.repository.PantryItemRepository;
import dev.capa.grindfuel.service.fooddb.FoodSearchService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Service
public class MealParsingService {

    private static final Logger log = LoggerFactory.getLogger(MealParsingService.class);

    private final GeminiClient geminiClient;
    private final FoodSearchService foodSearchService;
    private final PantryItemRepository pantryRepository;
    private final FoodRepository foodRepository;
    private final ObjectMapper objectMapper;

    public MealParsingService(GeminiClient geminiClient, FoodSearchService foodSearchService,
                              PantryItemRepository pantryRepository, FoodRepository foodRepository,
                              ObjectMapper objectMapper) {
        this.geminiClient = geminiClient;
        this.foodSearchService = foodSearchService;
        this.pantryRepository = pantryRepository;
        this.foodRepository = foodRepository;
        this.objectMapper = objectMapper;
    }

    public MealParseResponse parseMeal(UUID userId, String userInput) {
        String pantryContext = buildPantryContext(userId);
        String prompt = buildParsingPrompt(userInput, pantryContext);

        // Call Gemini
        List<RawParsedItem> rawItems = callGeminiForParsing(prompt);

        // Enrich with nutrients from food DB
        List<ParsedFoodItem> enriched = rawItems.stream()
                .map(raw -> enrichWithNutrients(raw))
                .toList();

        // Calculate totals
        BigDecimal totalKcal = enriched.stream().map(ParsedFoodItem::kcal)
                .filter(v -> v != null).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalProtein = enriched.stream().map(ParsedFoodItem::proteinG)
                .filter(v -> v != null).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalCarbs = enriched.stream().map(ParsedFoodItem::carbsG)
                .filter(v -> v != null).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalFat = enriched.stream().map(ParsedFoodItem::fatG)
                .filter(v -> v != null).reduce(BigDecimal.ZERO, BigDecimal::add);

        return new MealParseResponse(enriched, totalKcal, totalProtein, totalCarbs, totalFat);
    }

    private ParsedFoodItem enrichWithNutrients(RawParsedItem raw) {
        List<FoodDto> results = foodSearchService.search(raw.foodName());

        if (!results.isEmpty()) {
            FoodDto food = results.get(0);
            BigDecimal factor = raw.grams().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
            return new ParsedFoodItem(raw.foodName(), raw.grams(), raw.estimated(), raw.notes())
                    .withNutrients(
                            food.id(),
                            food.kcal100g().multiply(factor).setScale(1, RoundingMode.HALF_UP),
                            food.protein100g().multiply(factor).setScale(1, RoundingMode.HALF_UP),
                            food.carbs100g().multiply(factor).setScale(1, RoundingMode.HALF_UP),
                            food.fat100g().multiply(factor).setScale(1, RoundingMode.HALF_UP),
                            food.source()
                    );
        }

        // No match — return with null nutrients, source=ai
        return new ParsedFoodItem(raw.foodName(), raw.grams(), raw.estimated(), raw.notes())
                .withNutrients(null, null, null, null, null, "ai");
    }

    private List<RawParsedItem> callGeminiForParsing(String prompt) {
        try {
            String response = geminiClient.generate(prompt);
            if (response == null) return List.of();

            RawParsedItem[] items = objectMapper.readValue(response, RawParsedItem[].class);
            return List.of(items);
        } catch (Exception e) {
            log.error("Failed to parse Gemini response for meal parsing", e);
            return List.of();
        }
    }

    private String buildPantryContext(UUID userId) {
        List<PantryItem> pantry = pantryRepository.findByUserId(userId);
        if (pantry.isEmpty()) return "Nessun alimento in dispensa.";

        StringBuilder sb = new StringBuilder();
        for (PantryItem item : pantry) {
            foodRepository.findById(item.getFoodId()).ifPresent(food ->
                    sb.append("- ").append(food.getName())
                            .append(item.isInfinite() ? " (∞)" : "")
                            .append("\n")
            );
        }
        return sb.toString();
    }

    private String buildParsingPrompt(String userInput, String pantryContext) {
        return """
                Sei un nutrizionista esperto italiano. L'utente descrive cosa ha mangiato in linguaggio naturale.
                
                REGOLE:
                1. Estrai ogni alimento separatamente
                2. Stima i grammi se non specificati (usa porzioni standard italiane)
                3. Conversioni: cotto→crudo (pasta ×2.5, riso ×3, carne ×1.3), "un bicchiere" = 200ml, "una fetta" = 30g pane
                4. Se l'alimento è composto (es. "pasta al pomodoro"), separa: pasta + sugo di pomodoro
                5. Segnala "estimated": true se hai dovuto stimare i grammi
                
                CONTESTO DISPENSA:
                %s
                
                INPUT UTENTE: "%s"
                
                RISPONDI ESCLUSIVAMENTE con un JSON array:
                [
                  {
                    "food_name": "string",
                    "grams": number,
                    "estimated": boolean,
                    "notes": "string oppure null"
                  }
                ]
                """.formatted(pantryContext, userInput);
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record RawParsedItem(
            @com.fasterxml.jackson.annotation.JsonProperty("food_name") String foodName,
            BigDecimal grams,
            boolean estimated,
            String notes
    ) {}
}
