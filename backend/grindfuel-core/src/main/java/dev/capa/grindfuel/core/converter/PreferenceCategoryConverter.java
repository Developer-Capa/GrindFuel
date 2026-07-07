package dev.capa.grindfuel.core.converter;

import dev.capa.grindfuel.core.enums.PreferenceCategory;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class PreferenceCategoryConverter implements AttributeConverter<PreferenceCategory, String> {

    @Override
    public String convertToDatabaseColumn(PreferenceCategory attribute) {
        return attribute == null ? null : attribute.toDbValue();
    }

    @Override
    public PreferenceCategory convertToEntityAttribute(String dbData) {
        return dbData == null ? null : PreferenceCategory.fromDbValue(dbData);
    }
}
