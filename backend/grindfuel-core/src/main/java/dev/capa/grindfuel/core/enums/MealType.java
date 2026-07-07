package dev.capa.grindfuel.core.enums;

public enum MealType {
    BREAKFAST,
    LUNCH,
    DINNER,
    SNACK;

    public String toDbValue() {
        return name().toLowerCase();
    }

    public static MealType fromDbValue(String value) {
        return valueOf(value.toUpperCase());
    }
}
