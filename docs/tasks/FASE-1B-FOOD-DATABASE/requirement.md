# FASE-1B-FOOD-DATABASE — Integrazione Database Alimenti

## Executive Summary
- **Feature**: Integrazione Open Food Facts + USDA FoodData Central per popolare il DB alimenti
- **Soluzione**: Client HTTP per entrambe le API, strategia di ricerca waterfall, caching locale, seed iniziale
- **Impatto**: ~15 file in 3 moduli (core, service, web)
- **Confidenza**: 🟢

## Contesto

GrindFuel necessita di un database alimenti ricco per funzionare. Invece di costruirne uno da zero, integriamo due fonti gratuite e complementari:
- **Open Food Facts** (OFF): 3M+ prodotti branded, barcode EAN, macros, ingredienti
- **USDA FoodData Central**: alimenti generici lab-grade (riso, pollo, frutta...)

L'utente cerca un alimento → il sistema cerca prima in locale, poi su OFF, poi su USDA, infine chiede all'AI come fallback.

---

## API Open Food Facts

- **Base URL**: `https://world.openfoodfacts.org/api/v2`
- **Ricerca per nome**: `GET /search?search_terms={query}&countries_tags=en:italy&page_size=20`
- **Ricerca per barcode**: `GET /product/{barcode}`
- **Autenticazione**: Nessuna (API pubblica)
- **Rate limiting**: fair use, User-Agent obbligatorio
- **User-Agent**: `GrindFuel/0.1.0 (dev.capa.grindfuel; contact@example.com)`
- **Formato risposta**: JSON con campo `products[].nutriments`

### Mapping OFF → Food entity

| Campo OFF | Campo Food |
|-----------|-----------|
| product_name | name |
| code | barcode |
| nutriments.energy-kcal_100g | kcal_100g |
| nutriments.proteins_100g | protein_100g |
| nutriments.carbohydrates_100g | carbs_100g |
| nutriments.fat_100g | fat_100g |
| nutriments.fiber_100g | fiber_100g |
| code | external_id |
| — | source = "openfoodfacts" |

---

## API USDA FoodData Central

- **Base URL**: `https://api.nal.usda.gov/fdc/v1`
- **Ricerca**: `GET /foods/search?query={query}&dataType=SR Legacy,Foundation&pageSize=20&api_key={key}`
- **Dettaglio**: `GET /food/{fdcId}?api_key={key}`
- **Autenticazione**: API key gratuita (registrazione su fdc.nal.usda.gov)
- **Rate limiting**: 1000 req/hour

### Mapping USDA → Food entity

| Campo USDA | Campo Food |
|------------|-----------|
| description | name |
| — | barcode = null |
| foodNutrients[nutrientId=1008].value | kcal_100g |
| foodNutrients[nutrientId=1003].value | protein_100g |
| foodNutrients[nutrientId=1005].value | carbs_100g |
| foodNutrients[nutrientId=1004].value | fat_100g |
| foodNutrients[nutrientId=1079].value | fiber_100g |
| fdcId (string) | external_id |
| — | source = "usda" |

---

## Componenti da implementare

### Modulo: grindfuel-service

| File | Classe | Responsabilità |
|------|--------|----------------|
| OpenFoodFactsClient.java | @Component | HTTP client per OFF API |
| UsdaClient.java | @Component | HTTP client per USDA API |
| FoodSearchService.java | @Service | Orchestrazione ricerca waterfall |
| FoodImportService.java | @Service | Import bulk alimenti per seed |
| FoodMapper.java | Utility | Conversione DTO OFF/USDA → Food entity |

### Modulo: grindfuel-web

| File | Classe | Responsabilità |
|------|--------|----------------|
| FoodController.java | @RestController | Endpoint search + barcode (estensione T1.6) |

### Modulo: grindfuel-core (DTO aggiuntivi)

| File | DTO | Uso |
|------|-----|-----|
| OpenFoodFactsProduct.java | Record | Deserializzazione risposta OFF |
| UsdaFoodItem.java | Record | Deserializzazione risposta USDA |
| FoodSearchResult.java | Record | Risultato unificato con source indicator |

---

## Endpoint REST

| Metodo | Endpoint | Descrizione |
|--------|----------|-------------|
| GET | /api/foods/search?q={query} | Ricerca waterfall: locale → OFF → USDA |
| GET | /api/foods/barcode/{ean} | Lookup per barcode (solo OFF) |

### Strategia di ricerca waterfall

```java
public List<FoodSearchResult> search(String query) {
    // 1. Cerca in locale (full-text search PostgreSQL)
    List<Food> local = foodRepository.searchByName(query);
    if (!local.isEmpty()) return mapToResults(local);

    // 2. Cerca su Open Food Facts
    List<Food> offResults = offClient.search(query);
    if (!offResults.isEmpty()) {
        foodRepository.saveAll(offResults);  // cache locale
        return mapToResults(offResults);
    }

    // 3. Cerca su USDA
    List<Food> usdaResults = usdaClient.search(query);
    if (!usdaResults.isEmpty()) {
        foodRepository.saveAll(usdaResults);  // cache locale
        return mapToResults(usdaResults);
    }

    // 4. Nessun risultato — il chiamante può chiedere all'AI
    return Collections.emptyList();
}
```

### Barcode lookup

```java
public Optional<Food> lookupBarcode(String ean) {
    // 1. Cerca in locale per barcode
    Optional<Food> local = foodRepository.findByBarcode(ean);
    if (local.isPresent()) return local;

    // 2. Cerca su OFF
    Optional<Food> offResult = offClient.getByBarcode(ean);
    offResult.ifPresent(foodRepository::save);  // cache
    return offResult;
}
```

---

## Seed iniziale (T1B.5)

Migration `V003__seed_common_foods.sql` con ~500 alimenti italiani comuni:
- Pasta (vari formati)
- Riso, pane, cereali
- Carne (pollo, manzo, maiale, tacchino)
- Pesce (tonno, salmone, merluzzo)
- Latticini (latte, yogurt, mozzarella, parmigiano)
- Frutta e verdura comuni
- Legumi
- Condimenti (olio, burro)

**Fonte dati per seed**: USDA SR Legacy (valori affidabili per generici).

Il seed viene generato da uno script che chiama USDA API e produce il file SQL. Non va in produzione via API runtime — è statico.

---

## Configurazione

**application.yml** — aggiunte:
```yaml
grindfuel:
  food:
    openfoodfacts:
      base-url: https://world.openfoodfacts.org/api/v2
      user-agent: "GrindFuel/0.1.0 (dev.capa.grindfuel)"
      timeout-ms: 5000
    usda:
      base-url: https://api.nal.usda.gov/fdc/v1
      api-key: ${USDA_API_KEY}
      timeout-ms: 5000
    search:
      max-results: 20
      cache-results: true
```

---

## Ordine di implementazione

```
T1B.1 (Client OFF) → T1B.2 (Client USDA) → T1B.6 (Mapper/normalizzazione) →
T1B.4 (Caching strategy) → T1B.7 (Search waterfall) → T1B.8 (Barcode endpoint) →
T1B.5 (Seed migration) → T1B.3 (Import service) → T1B.9 (Test)
```

## ⛔ Negative scope

- NON implementare barcode scanner frontend (è T3.11)
- NON implementare suggerimenti AI basati su food DB (è Fase 2)
- NON importare tutto il catalogo OFF (solo on-demand + seed base)
- NON implementare sync periodica con OFF/USDA (solo lookup on-demand)

## Acceptance Criteria

1. **AC1**: GET /api/foods/search?q=pasta → risultati dal DB locale (dopo seed)
2. **AC2**: GET /api/foods/search?q=Barilla → risultato da OFF (salvato in cache)
3. **AC3**: GET /api/foods/barcode/8076802085738 → prodotto OFF con macros
4. **AC4**: Seconda chiamata stessa query → risposta da cache locale (no hit API esterna)
5. **AC5**: OFF non raggiungibile → fallback su USDA → risultato comunque
6. **AC6**: Entrambe API down → risposta vuota 200 (non errore 500)
7. **AC7**: Seed migration: dopo apply, `SELECT count(*) FROM foods WHERE source='usda'` ≥ 400

## Rischi

1. **USDA API key**: serve registrazione gratuita — non bloccante ma necessaria prima dell'implementazione
2. **Qualità dati OFF**: prodotti con macros mancanti o errati — filtrare prodotti senza kcal_100g
3. **Rate limiting OFF**: non documentato ufficialmente, ma "be nice" — max 10 req/sec
4. **Encoding nomi**: alimenti italiani con accenti — assicurarsi UTF-8 everywhere
5. **Deduplicazione**: stesso alimento trovato su OFF e USDA — usa `external_id` + `source` come chiave di unicità
