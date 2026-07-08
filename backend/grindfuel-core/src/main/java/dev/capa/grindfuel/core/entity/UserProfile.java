package dev.capa.grindfuel.core.entity;

import dev.capa.grindfuel.core.converter.ActivityLevelConverter;
import dev.capa.grindfuel.core.converter.GoalConverter;
import dev.capa.grindfuel.core.converter.SexConverter;
import dev.capa.grindfuel.core.enums.ActivityLevel;
import dev.capa.grindfuel.core.enums.Goal;
import dev.capa.grindfuel.core.enums.Sex;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false, unique = true)
    private UUID userId;

    private Integer age;

    @Column(name = "height_cm")
    private BigDecimal heightCm;

    @Column(name = "weight_kg")
    private BigDecimal weightKg;

    @Convert(converter = SexConverter.class)
    private Sex sex;

    @Convert(converter = ActivityLevelConverter.class)
    @Column(name = "activity_level")
    private ActivityLevel activityLevel;

    @Convert(converter = GoalConverter.class)
    private Goal goal;

    @Column(name = "target_kcal")
    private Integer targetKcal;

    @Column(name = "target_protein_g")
    private Integer targetProteinG;

    @Column(name = "target_carbs_g")
    private Integer targetCarbsG;

    @Column(name = "target_fat_g")
    private Integer targetFatG;

    @Column(name = "target_water_ml")
    private Integer targetWaterMl;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserProfile() {
    }

    public UserProfile(UUID id, UUID userId) {
        this.id = id;
        this.userId = userId;
        this.updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public BigDecimal getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(BigDecimal heightCm) {
        this.heightCm = heightCm;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(BigDecimal weightKg) {
        this.weightKg = weightKg;
    }

    public Sex getSex() {
        return sex;
    }

    public void setSex(Sex sex) {
        this.sex = sex;
    }

    public ActivityLevel getActivityLevel() {
        return activityLevel;
    }

    public void setActivityLevel(ActivityLevel activityLevel) {
        this.activityLevel = activityLevel;
    }

    public Goal getGoal() {
        return goal;
    }

    public void setGoal(Goal goal) {
        this.goal = goal;
    }

    public Integer getTargetKcal() {
        return targetKcal;
    }

    public void setTargetKcal(Integer targetKcal) {
        this.targetKcal = targetKcal;
    }

    public Integer getTargetProteinG() {
        return targetProteinG;
    }

    public void setTargetProteinG(Integer targetProteinG) {
        this.targetProteinG = targetProteinG;
    }

    public Integer getTargetCarbsG() {
        return targetCarbsG;
    }

    public void setTargetCarbsG(Integer targetCarbsG) {
        this.targetCarbsG = targetCarbsG;
    }

    public Integer getTargetFatG() {
        return targetFatG;
    }

    public void setTargetFatG(Integer targetFatG) {
        this.targetFatG = targetFatG;
    }

    public Integer getTargetWaterMl() {
        return targetWaterMl;
    }

    public void setTargetWaterMl(Integer targetWaterMl) {
        this.targetWaterMl = targetWaterMl;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
