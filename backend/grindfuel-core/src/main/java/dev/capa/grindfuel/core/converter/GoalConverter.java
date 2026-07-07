package dev.capa.grindfuel.core.converter;

import dev.capa.grindfuel.core.enums.Goal;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class GoalConverter implements AttributeConverter<Goal, String> {

    @Override
    public String convertToDatabaseColumn(Goal attribute) {
        return attribute == null ? null : attribute.toDbValue();
    }

    @Override
    public Goal convertToEntityAttribute(String dbData) {
        return dbData == null ? null : Goal.fromDbValue(dbData);
    }
}
