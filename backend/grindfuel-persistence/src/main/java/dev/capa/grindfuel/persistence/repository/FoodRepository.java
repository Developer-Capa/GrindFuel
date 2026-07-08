package dev.capa.grindfuel.persistence.repository;

import dev.capa.grindfuel.core.entity.Food;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface FoodRepository extends JpaRepository<Food, UUID> {

    @Query("SELECT f FROM Food f WHERE LOWER(f.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Food> searchByName(@Param("query") String query, Pageable pageable);

    @Query("SELECT f FROM Food f WHERE LOWER(f.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "AND (f.source <> dev.capa.grindfuel.core.enums.FoodSource.USER OR f.createdBy = :userId)")
    Page<Food> searchByNameForUser(@Param("query") String query, @Param("userId") UUID userId, Pageable pageable);

    Optional<Food> findByBarcode(String barcode);

    Optional<Food> findByExternalIdAndSource(String externalId, dev.capa.grindfuel.core.enums.FoodSource source);
}
