package dev.capa.grindfuel.service.fooddb;

import dev.capa.grindfuel.core.dto.FoodDto;
import dev.capa.grindfuel.core.entity.Food;
import dev.capa.grindfuel.core.enums.FoodSource;
import dev.capa.grindfuel.persistence.repository.FoodRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class FoodSearchService {

    private static final Logger log = LoggerFactory.getLogger(FoodSearchService.class);

    private final FoodRepository foodRepository;
    private final OpenFoodFactsClient offClient;
    private final UsdaClient usdaClient;
    private final FoodDbProperties properties;

    public FoodSearchService(FoodRepository foodRepository, OpenFoodFactsClient offClient,
                             UsdaClient usdaClient, FoodDbProperties properties) {
        this.foodRepository = foodRepository;
        this.offClient = offClient;
        this.usdaClient = usdaClient;
        this.properties = properties;
    }

    /**
     * Waterfall search: local DB → Open Food Facts → USDA
     */
    @Transactional
    public List<FoodDto> search(String query) {
        return search(query, null);
    }

    /**
     * Waterfall search with user context: local DB (user-scoped) → Open Food Facts → USDA
     */
    @Transactional
    public List<FoodDto> search(String query, UUID userId) {
        int maxResults = properties.search().maxResults();

        // 1. Local DB search (user-scoped: public foods + user's custom foods)
        List<Food> localResults;
        if (userId != null) {
            localResults = foodRepository.searchByNameForUser(query, userId, PageRequest.of(0, maxResults)).getContent();
        } else {
            localResults = foodRepository.searchByName(query, PageRequest.of(0, maxResults)).getContent();
        }
        if (!localResults.isEmpty()) {
            log.debug("Found {} results in local DB for '{}'", localResults.size(), query);
            return localResults.stream().map(this::toDto).toList();
        }

        // 2. Open Food Facts
        List<Food> offResults = offClient.search(query);
        if (!offResults.isEmpty()) {
            log.debug("Found {} results from OFF for '{}'", offResults.size(), query);
            List<Food> saved = saveNewFoods(offResults);
            return saved.stream().map(this::toDto).toList();
        }

        // 3. USDA
        List<Food> usdaResults = usdaClient.search(query);
        if (!usdaResults.isEmpty()) {
            log.debug("Found {} results from USDA for '{}'", usdaResults.size(), query);
            List<Food> saved = saveNewFoods(usdaResults);
            return saved.stream().map(this::toDto).toList();
        }

        // 4. Nothing found
        log.debug("No results found for '{}'", query);
        return List.of();
    }

    /**
     * Barcode lookup: local → Open Food Facts
     */
    @Transactional
    public Optional<FoodDto> lookupBarcode(String barcode) {
        // 1. Local
        Optional<Food> local = foodRepository.findByBarcode(barcode);
        if (local.isPresent()) {
            return local.map(this::toDto);
        }

        // 2. OFF
        Optional<Food> offResult = offClient.getByBarcode(barcode);
        if (offResult.isPresent()) {
            Food saved = saveFoodIfNew(offResult.get());
            return Optional.of(toDto(saved));
        }

        return Optional.empty();
    }

    private List<Food> saveNewFoods(List<Food> foods) {
        return foods.stream()
                .map(this::saveFoodIfNew)
                .toList();
    }

    private Food saveFoodIfNew(Food food) {
        if (food.getExternalId() != null) {
            Optional<Food> existing = foodRepository.findByExternalIdAndSource(
                    food.getExternalId(), food.getSource());
            if (existing.isPresent()) {
                return existing.get();
            }
        }
        return foodRepository.save(food);
    }

    private FoodDto toDto(Food f) {
        return new FoodDto(
                f.getId(), f.getName(), f.getBarcode(),
                f.getKcal100g(), f.getProtein100g(), f.getCarbs100g(),
                f.getFat100g(), f.getFiber100g(),
                f.getSource().toDbValue()
        );
    }
}
