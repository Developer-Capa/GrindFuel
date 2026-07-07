package dev.capa.grindfuel.core.enums;

public enum PreferenceCategory {
    DISLIKE,
    INTOLERANCE,
    PREFERENCE,
    COMBINATION;

    public String toDbValue() {
        return name().toLowerCase();
    }

    public static PreferenceCategory fromDbValue(String value) {
        return valueOf(value.toUpperCase());
    }
}
