package dev.capa.grindfuel.service.fooddb;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import dev.capa.grindfuel.core.entity.Food;
import dev.capa.grindfuel.core.enums.FoodSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
public class UsdaClient {

    private static final Logger log = LoggerFactory.getLogger(UsdaClient.class);

    // USDA Nutrient IDs
    private static final int ENERGY_KCAL = 1008;
    private static final int PROTEIN = 1003;
    private static final int CARBS = 1005;
    private static final int FAT = 1004;
    private static final int FIBER = 1079;

    private final RestClient restClient;
    private final String apiKey;
    private final int maxResults;

    public UsdaClient(FoodDbProperties properties) {
        FoodDbProperties.UsdaConfig config = properties.usda();
        this.apiKey = config.apiKey();
        this.maxResults = properties.search().maxResults();
        this.restClient = RestClient.builder()
                .baseUrl(config.baseUrl())
                .build();
    }

    public List<Food> search(String query) {
        try {
            UsdaSearchResponse response = restClient.get()
                    .uri("/foods/search?query={query}&dataType=SR Legacy,Foundation&pageSize={size}&api_key={key}",
                            query, maxResults, apiKey)
                    .retrieve()
                    .body(UsdaSearchResponse.class);

            if (response == null || response.foods() == null) {
                return Collections.emptyList();
            }

            return response.foods().stream()
                    .filter(f -> f.description() != null && !f.description().isBlank())
                    .map(this::toFood)
                    .toList();
        } catch (Exception e) {
            log.warn("USDA search failed for query '{}': {}", query, e.getMessage());
            return Collections.emptyList();
        }
    }

    private Food toFood(UsdaFoodItem item) {
        Food food = new Food(
                UUID.randomUUID(),
                item.description(),
                getNutrientValue(item, ENERGY_KCAL),
                getNutrientValue(item, PROTEIN),
                getNutrientValue(item, CARBS),
                getNutrientValue(item, FAT),
                FoodSource.USDA
        );
        food.setExternalId(String.valueOf(item.fdcId()));
        food.setFiber100g(getNutrientValue(item, FIBER));
        return food;
    }

    private BigDecimal getNutrientValue(UsdaFoodItem item, int nutrientId) {
        if (item.foodNutrients() == null) return BigDecimal.ZERO;
        return item.foodNutrients().stream()
                .filter(n -> n.nutrientId() == nutrientId)
                .findFirst()
                .map(n -> BigDecimal.valueOf(n.value()))
                .orElse(BigDecimal.ZERO);
    }

    // --- Response DTOs ---

    @JsonIgnoreProperties(ignoreUnknown = true)
    record UsdaSearchResponse(List<UsdaFoodItem> foods) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record UsdaFoodItem(
            @JsonProperty("fdcId") int fdcId,
            String description,
            List<UsdaNutrient> foodNutrients
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record UsdaNutrient(
            @JsonProperty("nutrientId") int nutrientId,
            double value
    ) {}
}
