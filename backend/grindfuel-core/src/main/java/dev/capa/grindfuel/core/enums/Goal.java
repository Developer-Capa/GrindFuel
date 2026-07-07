package dev.capa.grindfuel.core.enums;

public enum Goal {
    CUT,
    BULK,
    MAINTAIN;

    public String toDbValue() {
        return name().toLowerCase();
    }

    public static Goal fromDbValue(String value) {
        return valueOf(value.toUpperCase());
    }
}
