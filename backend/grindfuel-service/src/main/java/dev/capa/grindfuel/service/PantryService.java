package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.dto.CreatePantryRequest;
import dev.capa.grindfuel.core.dto.PantryItemDto;
import dev.capa.grindfuel.core.entity.Food;
import dev.capa.grindfuel.core.entity.PantryItem;
import dev.capa.grindfuel.persistence.repository.FoodRepository;
import dev.capa.grindfuel.persistence.repository.PantryItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class PantryService {

    private final PantryItemRepository pantryRepository;
    private final FoodRepository foodRepository;

    public PantryService(PantryItemRepository pantryRepository, FoodRepository foodRepository) {
        this.pantryRepository = pantryRepository;
        this.foodRepository = foodRepository;
    }

    @Transactional(readOnly = true)
    public List<PantryItemDto> getPantry(UUID userId) {
        return pantryRepository.findByUserId(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public PantryItemDto addToPantry(UUID userId, CreatePantryRequest request) {
        PantryItem item = new PantryItem(UUID.randomUUID(), userId, request.foodId());
        item.setQuantity(request.quantity());
        item.setPackageWeightG(request.packageWeightG());
        item.setInfinite(request.infinite());
        item.setLowThreshold(request.lowThreshold());

        pantryRepository.save(item);
        return toDto(item);
    }

    @Transactional
    public PantryItemDto updatePantryItem(UUID userId, UUID itemId, CreatePantryRequest request) {
        PantryItem item = pantryRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Pantry item not found: " + itemId));
        if (!item.getUserId().equals(userId)) {
            throw new SecurityException("Access denied");
        }

        item.setQuantity(request.quantity());
        item.setPackageWeightG(request.packageWeightG());
        item.setInfinite(request.infinite());
        item.setLowThreshold(request.lowThreshold());

        pantryRepository.save(item);
        return toDto(item);
    }

    @Transactional
    public void removePantryItem(UUID userId, UUID itemId) {
        PantryItem item = pantryRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Pantry item not found: " + itemId));
        if (!item.getUserId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        pantryRepository.delete(item);
    }

    private PantryItemDto toDto(PantryItem item) {
        String foodName = foodRepository.findById(item.getFoodId())
                .map(Food::getName).orElse("Unknown");
        return new PantryItemDto(
                item.getId(), item.getFoodId(), foodName,
                item.getQuantity(), item.getPackageWeightG(),
                item.isInfinite(), item.getLowThreshold()
        );
    }
}
