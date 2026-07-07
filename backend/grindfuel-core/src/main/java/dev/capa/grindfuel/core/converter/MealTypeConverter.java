package dev.capa.grindfuel.core.converter;

import dev.capa.grindfuel.core.enums.MealType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class MealTypeConverter implements AttributeConverter<MealType, String> {

    @Override
    public String convertToDatabaseColumn(MealType attribute) {
        return attribute == null ? null : attribute.toDbValue();
    }

    @Override
    public MealType convertToEntityAttribute(String dbData) {
        return dbData == null ? null : MealType.fromDbValue(dbData);
    }
}
