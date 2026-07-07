package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.dto.CreatePreferenceRequest;
import dev.capa.grindfuel.core.dto.PreferenceDto;
import dev.capa.grindfuel.core.entity.UserPreference;
import dev.capa.grindfuel.core.enums.PreferenceCategory;
import dev.capa.grindfuel.persistence.repository.UserPreferenceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class PreferenceService {

    private final UserPreferenceRepository preferenceRepository;

    public PreferenceService(UserPreferenceRepository preferenceRepository) {
        this.preferenceRepository = preferenceRepository;
    }

    @Transactional(readOnly = true)
    public List<PreferenceDto> getPreferences(UUID userId) {
        return preferenceRepository.findByUserId(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public PreferenceDto addPreference(UUID userId, CreatePreferenceRequest request) {
        UserPreference pref = new UserPreference(
                UUID.randomUUID(),
                userId,
                request.preferenceText(),
                PreferenceCategory.fromDbValue(request.category())
        );
        preferenceRepository.save(pref);
        return toDto(pref);
    }

    @Transactional
    public void removePreference(UUID userId, UUID prefId) {
        UserPreference pref = preferenceRepository.findById(prefId)
                .orElseThrow(() -> new IllegalArgumentException("Preference not found: " + prefId));
        if (!pref.getUserId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        preferenceRepository.delete(pref);
    }

    private PreferenceDto toDto(UserPreference p) {
        return new PreferenceDto(p.getId(), p.getPreferenceText(), p.getCategory().toDbValue());
    }
}
