package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.dto.CreateMealRequest;
import dev.capa.grindfuel.core.dto.MacroBudgetDto;
import dev.capa.grindfuel.core.dto.MealLogDto;
import dev.capa.grindfuel.core.entity.Food;
import dev.capa.grindfuel.core.entity.MealLog;
import dev.capa.grindfuel.core.entity.UserProfile;
import dev.capa.grindfuel.core.enums.FoodSource;
import dev.capa.grindfuel.core.enums.MealType;
import dev.capa.grindfuel.persistence.repository.FoodRepository;
import dev.capa.grindfuel.persistence.repository.MealLogRepository;
import dev.capa.grindfuel.persistence.repository.PantryItemRepository;
import dev.capa.grindfuel.persistence.repository.UserProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MealServiceTest {

    @Mock
    private MealLogRepository mealLogRepository;
    @Mock
    private FoodRepository foodRepository;
    @Mock
    private UserProfileRepository profileRepository;
    @Mock
    private PantryItemRepository pantryRepository;

    private MealService mealService;

    private final UUID userId = UUID.randomUUID();
    private final UUID foodId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        mealService = new MealService(mealLogRepository, foodRepository, profileRepository, pantryRepository);
    }

    @Test
    void createMeal_calculatesNutrients() {
        Food pasta = new Food(foodId, "Pasta", new BigDecimal("355.0"),
                new BigDecimal("13.0"), new BigDecimal("72.0"),
                new BigDecimal("1.5"), FoodSource.USDA);

        when(foodRepository.findById(foodId)).thenReturn(Optional.of(pasta));
        when(mealLogRepository.save(any(MealLog.class))).thenAnswer(i -> i.getArgument(0));
        when(foodRepository.findById(foodId)).thenReturn(Optional.of(pasta));

        CreateMealRequest request = new CreateMealRequest(
                LocalDate.now(), "breakfast", foodId, new BigDecimal("80"));

        MealLogDto result = mealService.createMeal(userId, request);

        assertNotNull(result);
        assertEquals(new BigDecimal("284.0"), result.kcal());
        assertEquals(new BigDecimal("10.4"), result.proteinG());
        assertEquals(new BigDecimal("57.6"), result.carbsG());
        assertEquals(new BigDecimal("1.2"), result.fatG());
        verify(mealLogRepository).save(any(MealLog.class));
    }

    @Test
    void createMeal_foodNotFound_throwsException() {
        when(foodRepository.findById(foodId)).thenReturn(Optional.empty());

        CreateMealRequest request = new CreateMealRequest(
                LocalDate.now(), "lunch", foodId, new BigDecimal("100"));

        assertThrows(IllegalArgumentException.class, () -> mealService.createMeal(userId, request));
    }

    @Test
    void getBudget_calculatesRemaining() {
        UserProfile profile = new UserProfile(UUID.randomUUID(), userId);
        profile.setTargetKcal(2000);
        profile.setTargetProteinG(150);
        profile.setTargetCarbsG(250);
        profile.setTargetFatG(70);

        MealLog meal = new MealLog(UUID.randomUUID(), userId, LocalDate.now(),
                MealType.BREAKFAST, foodId, new BigDecimal("100"),
                new BigDecimal("355.0"), new BigDecimal("13.0"),
                new BigDecimal("72.0"), new BigDecimal("1.5"));

        when(profileRepository.findByUserId(userId)).thenReturn(Optional.of(profile));
        when(mealLogRepository.findByUserIdAndDate(userId, LocalDate.now())).thenReturn(List.of(meal));

        MacroBudgetDto budget = mealService.getBudget(userId, LocalDate.now());

        assertEquals(new BigDecimal("355.0"), budget.consumedKcal());
        assertEquals(new BigDecimal("1645.0"), budget.remainingKcal());
        assertEquals(new BigDecimal("137.0"), budget.remainingProteinG());
    }

    @Test
    void deleteMeal_wrongUser_throwsSecurityException() {
        UUID otherUserId = UUID.randomUUID();
        MealLog meal = new MealLog(UUID.randomUUID(), otherUserId, LocalDate.now(),
                MealType.LUNCH, foodId, BigDecimal.TEN,
                BigDecimal.TEN, BigDecimal.ONE, BigDecimal.ONE, BigDecimal.ONE);

        when(mealLogRepository.findById(meal.getId())).thenReturn(Optional.of(meal));

        assertThrows(SecurityException.class, () -> mealService.deleteMeal(userId, meal.getId()));
    }
}
