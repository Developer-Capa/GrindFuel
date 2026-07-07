package dev.capa.grindfuel.service.fooddb;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import dev.capa.grindfuel.core.entity.Food;
import dev.capa.grindfuel.core.enums.FoodSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@EnableConfigurationProperties(FoodDbProperties.class)
public class OpenFoodFactsClient {

    private static final Logger log = LoggerFactory.getLogger(OpenFoodFactsClient.class);

    private final RestClient restClient;
    private final int maxResults;

    public OpenFoodFactsClient(FoodDbProperties properties) {
        FoodDbProperties.OpenFoodFactsConfig config = properties.openfoodfacts();
        this.maxResults = properties.search().maxResults();
        this.restClient = RestClient.builder()
                .baseUrl(config.baseUrl())
                .defaultHeader("User-Agent", config.userAgent())
                .build();
    }

    public List<Food> search(String query) {
        try {
            OffSearchResponse response = restClient.get()
                    .uri("/search?search_terms={query}&page_size={size}&json=1",
                            query, maxResults)
                    .retrieve()
                    .body(OffSearchResponse.class);

            if (response == null || response.products() == null) {
                return Collections.emptyList();
            }

            return response.products().stream()
                    .filter(this::hasValidNutrients)
                    .map(this::toFood)
                    .toList();
        } catch (Exception e) {
            log.warn("Open Food Facts search failed for query '{}': {}", query, e.getMessage());
            return Collections.emptyList();
        }
    }

    public Optional<Food> getByBarcode(String barcode) {
        try {
            OffProductResponse response = restClient.get()
                    .uri("/product/{barcode}?fields=product_name,code,nutriments", barcode)
                    .retrieve()
                    .body(OffProductResponse.class);

            if (response == null || response.product() == null || !hasValidNutrients(response.product())) {
                return Optional.empty();
            }

            return Optional.of(toFood(response.product()));
        } catch (Exception e) {
            log.warn("Open Food Facts barcode lookup failed for '{}': {}", barcode, e.getMessage());
            return Optional.empty();
        }
    }

    private boolean hasValidNutrients(OffProduct product) {
        return product.productName() != null
                && !product.productName().isBlank()
                && product.nutriments() != null
                && product.nutriments().energyKcal100g() != null;
    }

    private Food toFood(OffProduct product) {
        Food food = new Food(
                UUID.randomUUID(),
                product.productName(),
                safeBigDecimal(product.nutriments().energyKcal100g()),
                safeBigDecimal(product.nutriments().proteins100g()),
                safeBigDecimal(product.nutriments().carbohydrates100g()),
                safeBigDecimal(product.nutriments().fat100g()),
                FoodSource.OPENFOODFACTS
        );
        food.setBarcode(product.code());
        food.setExternalId(product.code());
        food.setFiber100g(safeBigDecimal(product.nutriments().fiber100g()));
        return food;
    }

    private BigDecimal safeBigDecimal(Double value) {
        return value != null ? BigDecimal.valueOf(value) : BigDecimal.ZERO;
    }

    // --- Response DTOs ---

    @JsonIgnoreProperties(ignoreUnknown = true)
    record OffSearchResponse(List<OffProduct> products) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record OffProductResponse(OffProduct product) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record OffProduct(
            @JsonProperty("product_name") String productName,
            String code,
            OffNutriments nutriments
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record OffNutriments(
            @JsonProperty("energy-kcal_100g") Double energyKcal100g,
            @JsonProperty("proteins_100g") Double proteins100g,
            @JsonProperty("carbohydrates_100g") Double carbohydrates100g,
            @JsonProperty("fat_100g") Double fat100g,
            @JsonProperty("fiber_100g") Double fiber100g
    ) {}
}
