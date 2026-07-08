package dev.capa.grindfuel.core.entity;

import dev.capa.grindfuel.core.converter.PreferenceCategoryConverter;
import dev.capa.grindfuel.core.enums.PreferenceCategory;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_preferences")
public class UserPreference {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "preference_text", nullable = false)
    private String preferenceText;

    @Convert(converter = PreferenceCategoryConverter.class)
    @Column(nullable = false)
    private PreferenceCategory category;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected UserPreference() {
    }

    public UserPreference(UUID id, UUID userId, String preferenceText, PreferenceCategory category) {
        this.id = id;
        this.userId = userId;
        this.preferenceText = preferenceText;
        this.category = category;
        this.createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getPreferenceText() {
        return preferenceText;
    }

    public void setPreferenceText(String preferenceText) {
        this.preferenceText = preferenceText;
    }

    public PreferenceCategory getCategory() {
        return category;
    }

    public void setCategory(PreferenceCategory category) {
        this.category = category;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
