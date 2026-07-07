package dev.capa.grindfuel.core.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "pantry")
public class PantryItem {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "food_id", nullable = false)
    private UUID foodId;

    private BigDecimal quantity;

    @Column(name = "package_weight_g")
    private BigDecimal packageWeightG;

    @Column(name = "is_infinite", nullable = false)
    private boolean infinite;

    @Column(name = "low_threshold")
    private BigDecimal lowThreshold;

    protected PantryItem() {
    }

    public PantryItem(UUID id, UUID userId, UUID foodId) {
        this.id = id;
        this.userId = userId;
        this.foodId = foodId;
        this.infinite = false;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public UUID getFoodId() {
        return foodId;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public void setQuantity(BigDecimal quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getPackageWeightG() {
        return packageWeightG;
    }

    public void setPackageWeightG(BigDecimal packageWeightG) {
        this.packageWeightG = packageWeightG;
    }

    public boolean isInfinite() {
        return infinite;
    }

    public void setInfinite(boolean infinite) {
        this.infinite = infinite;
    }

    public BigDecimal getLowThreshold() {
        return lowThreshold;
    }

    public void setLowThreshold(BigDecimal lowThreshold) {
        this.lowThreshold = lowThreshold;
    }
}
