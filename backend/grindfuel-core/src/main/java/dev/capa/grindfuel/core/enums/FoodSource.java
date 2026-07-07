package dev.capa.grindfuel.core.enums;

public enum FoodSource {
    USDA,
    OPENFOODFACTS,
    USER,
    AI;

    public String toDbValue() {
        return name().toLowerCase();
    }

    public static FoodSource fromDbValue(String value) {
        return valueOf(value.toUpperCase());
    }
}
