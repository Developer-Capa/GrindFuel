package dev.capa.grindfuel.core.converter;

import dev.capa.grindfuel.core.enums.ActivityLevel;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ActivityLevelConverter implements AttributeConverter<ActivityLevel, String> {

    @Override
    public String convertToDatabaseColumn(ActivityLevel attribute) {
        return attribute == null ? null : attribute.toDbValue();
    }

    @Override
    public ActivityLevel convertToEntityAttribute(String dbData) {
        return dbData == null ? null : ActivityLevel.fromDbValue(dbData);
    }
}
