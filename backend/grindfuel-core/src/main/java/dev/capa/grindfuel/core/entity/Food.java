package dev.capa.grindfuel.core.entity;

import dev.capa.grindfuel.core.converter.FoodSourceConverter;
import dev.capa.grindfuel.core.enums.FoodSource;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "foods")
public class Food {

    @Id
    private UUID id;

    @Column(nullable = false)
    private String name;

    private String barcode;

    @Column(name = "kcal_100g", nullable = false)
    private BigDecimal kcal100g;

    @Column(name = "protein_100g", nullable = false)
    private BigDecimal protein100g;

    @Column(name = "carbs_100g", nullable = false)
    private BigDecimal carbs100g;

    @Column(name = "fat_100g", nullable = false)
    private BigDecimal fat100g;

    @Column(name = "fiber_100g")
    private BigDecimal fiber100g;

    @Convert(converter = FoodSourceConverter.class)
    @Column(nullable = false)
    private FoodSource source;

    @Column(name = "external_id")
    private String externalId;

    @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected Food() {
    }

    public Food(UUID id, String name, BigDecimal kcal100g, BigDecimal protein100g,
                BigDecimal carbs100g, BigDecimal fat100g, FoodSource source) {
        this.id = id;
        this.name = name;
        this.kcal100g = kcal100g;
        this.protein100g = protein100g;
        this.carbs100g = carbs100g;
        this.fat100g = fat100g;
        this.source = source;
        this.createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBarcode() {
        return barcode;
    }

    public void setBarcode(String barcode) {
        this.barcode = barcode;
    }

    public BigDecimal getKcal100g() {
        return kcal100g;
    }

    public void setKcal100g(BigDecimal kcal100g) {
        this.kcal100g = kcal100g;
    }

    public BigDecimal getProtein100g() {
        return protein100g;
    }

    public void setProtein100g(BigDecimal protein100g) {
        this.protein100g = protein100g;
    }

    public BigDecimal getCarbs100g() {
        return carbs100g;
    }

    public void setCarbs100g(BigDecimal carbs100g) {
        this.carbs100g = carbs100g;
    }

    public BigDecimal getFat100g() {
        return fat100g;
    }

    public void setFat100g(BigDecimal fat100g) {
        this.fat100g = fat100g;
    }

    public BigDecimal getFiber100g() {
        return fiber100g;
    }

    public void setFiber100g(BigDecimal fiber100g) {
        this.fiber100g = fiber100g;
    }

    public FoodSource getSource() {
        return source;
    }

    public String getExternalId() {
        return externalId;
    }

    public void setExternalId(String externalId) {
        this.externalId = externalId;
    }

    public UUID getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(UUID createdBy) {
        this.createdBy = createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
