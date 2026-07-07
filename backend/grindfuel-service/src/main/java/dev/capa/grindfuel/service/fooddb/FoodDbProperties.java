package dev.capa.grindfuel.service.fooddb;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "grindfuel.food")
public record FoodDbProperties(
        OpenFoodFactsConfig openfoodfacts,
        UsdaConfig usda,
        SearchConfig search
) {
    public record OpenFoodFactsConfig(
            String baseUrl,
            String userAgent,
            int timeoutMs
    ) {}

    public record UsdaConfig(
            String baseUrl,
            String apiKey,
            int timeoutMs
    ) {}

    public record SearchConfig(
            int maxResults,
            boolean cacheResults
    ) {}
}
