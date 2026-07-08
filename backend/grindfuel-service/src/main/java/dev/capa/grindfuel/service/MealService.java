package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.dto.CreateMealRequest;
import dev.capa.grindfuel.core.dto.MacroBudgetDto;
import dev.capa.grindfuel.core.dto.MealLogDto;
import dev.capa.grindfuel.core.entity.Food;
import dev.capa.grindfuel.core.entity.MealLog;
import dev.capa.grindfuel.core.entity.PantryItem;
import dev.capa.grindfuel.core.entity.UserProfile;
import dev.capa.grindfuel.core.enums.MealType;
import dev.capa.grindfuel.persistence.repository.FoodRepository;
import dev.capa.grindfuel.persistence.repository.MealLogRepository;
import dev.capa.grindfuel.persistence.repository.PantryItemRepository;
import dev.capa.grindfuel.persistence.repository.UserProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class MealService {

    private static final Logger log = LoggerFactory.getLogger(MealService.class);

    private final MealLogRepository mealLogRepository;
    private final FoodRepository foodRepository;
    private final UserProfileRepository profileRepository;
    private final PantryItemRepository pantryRepository;

    public MealService(MealLogRepository mealLogRepository, FoodRepository foodRepository,
                       UserProfileRepository profileRepository, PantryItemRepository pantryRepository) {
        this.mealLogRepository = mealLogRepository;
        this.foodRepository = foodRepository;
        this.profileRepository = profileRepository;
        this.pantryRepository = pantryRepository;
    }

    @Transactional(readOnly = true)
    public List<MealLogDto> getMealsByDate(UUID userId, LocalDate date) {
        return mealLogRepository.findByUserIdAndDate(userId, date).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public MealLogDto createMeal(UUID userId, CreateMealRequest request) {
        Food food = foodRepository.findById(request.foodId())
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + request.foodId()));

        BigDecimal grams = request.grams();
        BigDecimal factor = grams.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);

        MealLog meal = new MealLog(
                UUID.randomUUID(),
                userId,
                request.date(),
                MealType.fromDbValue(request.mealType()),
                food.getId(),
                grams,
                food.getKcal100g().multiply(factor).setScale(1, RoundingMode.HALF_UP),
                food.getProtein100g().multiply(factor).setScale(1, RoundingMode.HALF_UP),
                food.getCarbs100g().multiply(factor).setScale(1, RoundingMode.HALF_UP),
                food.getFat100g().multiply(factor).setScale(1, RoundingMode.HALF_UP)
        );

        mealLogRepository.save(meal);
        scalePantry(userId, food.getId(), grams);
        return toDto(meal);
    }

    @Transactional
    public MealLogDto updateMeal(UUID userId, UUID mealId, dev.capa.grindfuel.core.dto.UpdateMealRequest request) {
        MealLog meal = mealLogRepository.findById(mealId)
                .orElseThrow(() -> new IllegalArgumentException("Meal not found: " + mealId));
        if (!meal.getUserId().equals(userId)) {
            throw new SecurityException("Access denied");
        }

        Food food = foodRepository.findById(request.foodId())
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + request.foodId()));

        BigDecimal grams = request.grams();
        BigDecimal factor = grams.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);

        meal.setFoodId(food.getId());
        meal.setMealType(MealType.fromDbValue(request.mealType()));
        meal.setGrams(grams);
        meal.setKcal(food.getKcal100g().multiply(factor).setScale(1, RoundingMode.HALF_UP));
        meal.setProteinG(food.getProtein100g().multiply(factor).setScale(1, RoundingMode.HALF_UP));
        meal.setCarbsG(food.getCarbs100g().multiply(factor).setScale(1, RoundingMode.HALF_UP));
        meal.setFatG(food.getFat100g().multiply(factor).setScale(1, RoundingMode.HALF_UP));

        mealLogRepository.save(meal);
        log.info("Meal updated: id={}, foodId={}, grams={}", mealId, food.getId(), grams);
        return toDto(meal);
    }

    @Transactional
    public void deleteMeal(UUID userId, UUID mealId) {
        MealLog meal = mealLogRepository.findById(mealId)
                .orElseThrow(() -> new IllegalArgumentException("Meal not found: " + mealId));
        if (!meal.getUserId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        mealLogRepository.delete(meal);
    }

    @Transactional(readOnly = true)
    public MacroBudgetDto getBudget(UUID userId, LocalDate date) {
        UserProfile profile = profileRepository.findByUserId(userId).orElse(null);
        List<MealLog> meals = mealLogRepository.findByUserIdAndDate(userId, date);

        BigDecimal consumedKcal = meals.stream().map(MealLog::getKcal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal consumedProtein = meals.stream().map(MealLog::getProteinG).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal consumedCarbs = meals.stream().map(MealLog::getCarbsG).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal consumedFat = meals.stream().map(MealLog::getFatG).reduce(BigDecimal.ZERO, BigDecimal::add);

        Integer targetKcal = profile != null ? profile.getTargetKcal() : null;
        Integer targetProtein = profile != null ? profile.getTargetProteinG() : null;
        Integer targetCarbs = profile != null ? profile.getTargetCarbsG() : null;
        Integer targetFat = profile != null ? profile.getTargetFatG() : null;

        return new MacroBudgetDto(
                targetKcal, targetProtein, targetCarbs, targetFat,
                consumedKcal, consumedProtein, consumedCarbs, consumedFat,
                targetKcal != null ? BigDecimal.valueOf(targetKcal).subtract(consumedKcal) : null,
                targetProtein != null ? BigDecimal.valueOf(targetProtein).subtract(consumedProtein) : null,
                targetCarbs != null ? BigDecimal.valueOf(targetCarbs).subtract(consumedCarbs) : null,
                targetFat != null ? BigDecimal.valueOf(targetFat).subtract(consumedFat) : null
        );
    }

    private MealLogDto toDto(MealLog m) {
        Food food = foodRepository.findById(m.getFoodId()).orElse(null);
        String foodName = food != null ? food.getName() : "Unknown";
        String foodSource = food != null ? food.getSource().toDbValue() : "unknown";
        return new MealLogDto(
                m.getId(), m.getDate(), m.getMealType().toDbValue(),
                m.getFoodId(), foodName, foodSource, m.getGrams(),
                m.getKcal(), m.getProteinG(), m.getCarbsG(), m.getFatG(),
                m.getRawInput(), m.isAiParsed()
        );
    }

    private void scalePantry(UUID userId, UUID foodId, BigDecimal gramsUsed) {
        pantryRepository.findByUserIdAndFoodId(userId, foodId).ifPresent(item -> {
            if (item.isInfinite()) {
                return; // Non scalare alimenti infiniti
            }
            if (item.getPackageWeightG() != null && item.getQuantity() != null) {
                BigDecimal packagesUsed = gramsUsed.divide(item.getPackageWeightG(), 4, RoundingMode.HALF_UP);
                BigDecimal newQuantity = item.getQuantity().subtract(packagesUsed);
                if (newQuantity.compareTo(BigDecimal.ZERO) <= 0) {
                    pantryRepository.delete(item);
                    log.info("Pantry item removed (depleted): foodId={}", foodId);
                } else {
                    item.setQuantity(newQuantity);
                    pantryRepository.save(item);
                    if (item.getLowThreshold() != null && newQuantity.compareTo(item.getLowThreshold()) < 0) {
                        log.info("Pantry item below threshold: foodId={}, qty={}", foodId, newQuantity);
                    }
                }
            }
        });
    }
}
