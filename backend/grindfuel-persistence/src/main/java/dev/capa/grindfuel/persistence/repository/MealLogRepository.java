package dev.capa.grindfuel.persistence.repository;

import dev.capa.grindfuel.core.entity.MealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface MealLogRepository extends JpaRepository<MealLog, UUID> {

    List<MealLog> findByUserIdAndDate(UUID userId, LocalDate date);

    List<MealLog> findByUserIdAndDateBetween(UUID userId, LocalDate from, LocalDate to);

    void deleteAllByUserId(UUID userId);
}
