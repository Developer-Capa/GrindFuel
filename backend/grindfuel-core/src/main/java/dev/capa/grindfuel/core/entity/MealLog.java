package dev.capa.grindfuel.core.entity;

import dev.capa.grindfuel.core.converter.MealTypeConverter;
import dev.capa.grindfuel.core.enums.MealType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "meal_logs")
public class MealLog {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(nullable = false)
    private LocalDate date;

    @Convert(converter = MealTypeConverter.class)
    @Column(name = "meal_type", nullable = false)
    private MealType mealType;

    @Column(name = "food_id", nullable = false)
    private UUID foodId;

    @Column(nullable = false)
    private BigDecimal grams;

    @Column(nullable = false)
    private BigDecimal kcal;

    @Column(name = "protein_g", nullable = false)
    private BigDecimal proteinG;

    @Column(name = "carbs_g", nullable = false)
    private BigDecimal carbsG;

    @Column(name = "fat_g", nullable = false)
    private BigDecimal fatG;

    @Column(name = "raw_input")
    private String rawInput;

    @Column(name = "ai_parsed", nullable = false)
    private boolean aiParsed;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected MealLog() {
    }

    public MealLog(UUID id, UUID userId, LocalDate date, MealType mealType,
                   UUID foodId, BigDecimal grams, BigDecimal kcal,
                   BigDecimal proteinG, BigDecimal carbsG, BigDecimal fatG) {
        this.id = id;
        this.userId = userId;
        this.date = date;
        this.mealType = mealType;
        this.foodId = foodId;
        this.grams = grams;
        this.kcal = kcal;
        this.proteinG = proteinG;
        this.carbsG = carbsG;
        this.fatG = fatG;
        this.aiParsed = false;
        this.createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public MealType getMealType() {
        return mealType;
    }

    public void setMealType(MealType mealType) {
        this.mealType = mealType;
    }

    public UUID getFoodId() {
        return foodId;
    }

    public void setFoodId(UUID foodId) {
        this.foodId = foodId;
    }

    public BigDecimal getGrams() {
        return grams;
    }

    public void setGrams(BigDecimal grams) {
        this.grams = grams;
    }

    public BigDecimal getKcal() {
        return kcal;
    }

    public void setKcal(BigDecimal kcal) {
        this.kcal = kcal;
    }

    public BigDecimal getProteinG() {
        return proteinG;
    }

    public void setProteinG(BigDecimal proteinG) {
        this.proteinG = proteinG;
    }

    public BigDecimal getCarbsG() {
        return carbsG;
    }

    public void setCarbsG(BigDecimal carbsG) {
        this.carbsG = carbsG;
    }

    public BigDecimal getFatG() {
        return fatG;
    }

    public void setFatG(BigDecimal fatG) {
        this.fatG = fatG;
    }

    public String getRawInput() {
        return rawInput;
    }

    public void setRawInput(String rawInput) {
        this.rawInput = rawInput;
    }

    public boolean isAiParsed() {
        return aiParsed;
    }

    public void setAiParsed(boolean aiParsed) {
        this.aiParsed = aiParsed;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
