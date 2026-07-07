package dev.capa.grindfuel.persistence.repository;

import dev.capa.grindfuel.core.entity.PantryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PantryItemRepository extends JpaRepository<PantryItem, UUID> {

    List<PantryItem> findByUserId(UUID userId);

    Optional<PantryItem> findByUserIdAndFoodId(UUID userId, UUID foodId);

    void deleteAllByUserId(UUID userId);
}
