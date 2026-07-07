package dev.capa.grindfuel.core.enums;

public enum ActivityLevel {
    SEDENTARY,
    LIGHT,
    MODERATE,
    ACTIVE,
    VERY_ACTIVE;

    public String toDbValue() {
        return name().toLowerCase();
    }

    public static ActivityLevel fromDbValue(String value) {
        return valueOf(value.toUpperCase());
    }
}
