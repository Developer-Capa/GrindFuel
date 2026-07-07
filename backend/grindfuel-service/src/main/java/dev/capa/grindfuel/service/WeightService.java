package dev.capa.grindfuel.service;

import dev.capa.grindfuel.core.dto.WeightEntryDto;
import dev.capa.grindfuel.core.entity.WeightEntry;
import dev.capa.grindfuel.persistence.repository.WeightEntryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class WeightService {

    private final WeightEntryRepository weightRepository;

    public WeightService(WeightEntryRepository weightRepository) {
        this.weightRepository = weightRepository;
    }

    @Transactional
    public WeightEntryDto recordWeight(UUID userId, LocalDate date, BigDecimal weightKg) {
        WeightEntry entry = weightRepository.findByUserIdAndDate(userId, date)
                .map(existing -> {
                    existing.setWeightKg(weightKg);
                    return existing;
                })
                .orElse(new WeightEntry(UUID.randomUUID(), userId, date, weightKg));

        weightRepository.save(entry);
        return new WeightEntryDto(entry.getDate(), entry.getWeightKg());
    }

    @Transactional(readOnly = true)
    public List<WeightEntryDto> getWeightHistory(UUID userId, LocalDate from, LocalDate to) {
        return weightRepository.findByUserIdAndDateBetweenOrderByDateAsc(userId, from, to).stream()
                .map(e -> new WeightEntryDto(e.getDate(), e.getWeightKg()))
                .toList();
    }
}
