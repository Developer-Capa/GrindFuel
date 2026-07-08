package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.dto.CreateFoodRequest;
import dev.capa.grindfuel.core.dto.FoodDto;
import dev.capa.grindfuel.core.entity.Food;
import dev.capa.grindfuel.core.enums.FoodSource;
import dev.capa.grindfuel.persistence.repository.FoodRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class FoodService {

    private final FoodRepository foodRepository;

    public FoodService(FoodRepository foodRepository) {
        this.foodRepository = foodRepository;
    }

    @Transactional(readOnly = true)
    public Page<FoodDto> searchFoods(String query, Pageable pageable) {
        return foodRepository.searchByName(query, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public FoodDto getFood(UUID id) {
        return foodRepository.findById(id).map(this::toDto)
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + id));
    }

    @Transactional
    public FoodDto createFood(UUID userId, CreateFoodRequest request) {
        Food food = new Food(
                UUID.randomUUID(),
                request.name(),
                request.kcal100g(),
                request.protein100g(),
                request.carbs100g(),
                request.fat100g(),
                FoodSource.USER
        );
        food.setBarcode(request.barcode());
        food.setFiber100g(request.fiber100g());
        food.setCreatedBy(userId);

        foodRepository.save(food);
        return toDto(food);
    }

    @Transactional
    public FoodDto updateFood(UUID userId, UUID foodId, CreateFoodRequest request) {
        Food food = foodRepository.findById(foodId)
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + foodId));
        if (food.getSource() != FoodSource.USER || !userId.equals(food.getCreatedBy())) {
            throw new SecurityException("Can only edit your own custom foods");
        }
        food.setName(request.name());
        food.setKcal100g(request.kcal100g());
        food.setProtein100g(request.protein100g());
        food.setCarbs100g(request.carbs100g());
        food.setFat100g(request.fat100g());
        food.setFiber100g(request.fiber100g());
        foodRepository.save(food);
        return toDto(food);
    }

    @Transactional
    public void deleteFood(UUID userId, UUID foodId) {
        Food food = foodRepository.findById(foodId)
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + foodId));
        if (food.getSource() != FoodSource.USER || !userId.equals(food.getCreatedBy())) {
            throw new SecurityException("Can only delete your own custom foods");
        }
        foodRepository.delete(food);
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
