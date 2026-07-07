package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.dto.UserProfileDto;
import dev.capa.grindfuel.core.entity.UserProfile;
import dev.capa.grindfuel.core.enums.ActivityLevel;
import dev.capa.grindfuel.core.enums.Goal;
import dev.capa.grindfuel.core.enums.Sex;
import dev.capa.grindfuel.persistence.repository.UserProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class ProfileService {

    private final UserProfileRepository profileRepository;

    public ProfileService(UserProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileDto getProfile(UUID userId) {
        return profileRepository.findByUserId(userId)
                .map(this::toDto)
                .orElse(new UserProfileDto(null, null, null, null, null, null,
                        null, null, null, null, null));
    }

    @Transactional
    public UserProfileDto updateProfile(UUID userId, UserProfileDto dto) {
        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> new UserProfile(UUID.randomUUID(), userId));

        profile.setAge(dto.age());
        profile.setHeightCm(dto.heightCm());
        profile.setWeightKg(dto.weightKg());
        profile.setSex(dto.sex() != null ? Sex.fromDbValue(dto.sex()) : null);
        profile.setActivityLevel(dto.activityLevel() != null ? ActivityLevel.fromDbValue(dto.activityLevel()) : null);
        profile.setGoal(dto.goal() != null ? Goal.fromDbValue(dto.goal()) : null);
        profile.setTargetKcal(dto.targetKcal());
        profile.setTargetProteinG(dto.targetProteinG());
        profile.setTargetCarbsG(dto.targetCarbsG());
        profile.setTargetFatG(dto.targetFatG());
        profile.setTargetWaterMl(dto.targetWaterMl());
        profile.setUpdatedAt(Instant.now());

        profileRepository.save(profile);
        return toDto(profile);
    }

    private UserProfileDto toDto(UserProfile p) {
        return new UserProfileDto(
                p.getAge(),
                p.getHeightCm(),
                p.getWeightKg(),
                p.getSex() != null ? p.getSex().toDbValue() : null,
                p.getActivityLevel() != null ? p.getActivityLevel().toDbValue() : null,
                p.getGoal() != null ? p.getGoal().toDbValue() : null,
                p.getTargetKcal(),
                p.getTargetProteinG(),
                p.getTargetCarbsG(),
                p.getTargetFatG(),
                p.getTargetWaterMl()
        );
    }
}
