package dev.capa.grindfuel.web.controller;

import dev.capa.grindfuel.core.dto.WeightEntryDto;
import dev.capa.grindfuel.service.WeightService;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class WeightController {

    private final WeightService weightService;

    public WeightController(WeightService weightService) {
        this.weightService = weightService;
    }

    @PostMapping("/weight")
    public ResponseEntity<WeightEntryDto> recordWeight(Authentication authentication,
                                                       @RequestBody WeightEntryDto dto) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(weightService.recordWeight(userId, dto.date(), dto.weightKg()));
    }

    @GetMapping("/stats/weight")
    public ResponseEntity<List<WeightEntryDto>> getWeightHistory(Authentication authentication,
                                                                  @RequestParam @NotNull LocalDate from,
                                                                  @RequestParam @NotNull LocalDate to) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(weightService.getWeightHistory(userId, from, to));
    }
}
