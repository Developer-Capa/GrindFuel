package dev.capa.grindfuel.core.enums;

public enum Sex {
    MALE,
    FEMALE;

    public String toDbValue() {
        return name().toLowerCase();
    }

    public static Sex fromDbValue(String value) {
        return valueOf(value.toUpperCase());
    }
}
