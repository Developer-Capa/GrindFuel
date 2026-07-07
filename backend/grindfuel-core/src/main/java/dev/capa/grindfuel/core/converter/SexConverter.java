package dev.capa.grindfuel.core.converter;

import dev.capa.grindfuel.core.enums.Sex;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class SexConverter implements AttributeConverter<Sex, String> {

    @Override
    public String convertToDatabaseColumn(Sex attribute) {
        return attribute == null ? null : attribute.toDbValue();
    }

    @Override
    public Sex convertToEntityAttribute(String dbData) {
        return dbData == null ? null : Sex.fromDbValue(dbData);
    }
}
