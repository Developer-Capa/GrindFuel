package dev.capa.grindfuel.persistence.repository;

import dev.capa.grindfuel.core.entity.WeightEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WeightEntryRepository extends JpaRepository<WeightEntry, UUID> {

    List<WeightEntry> findByUserIdAndDateBetweenOrderByDateAsc(UUID userId, LocalDate from, LocalDate to);

    Optional<WeightEntry> findByUserIdAndDate(UUID userId, LocalDate date);

    void deleteAllByUserId(UUID userId);
}
