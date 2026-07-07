# FASE-1-BACKEND-CORE — Backend Core

## Executive Summary
- **Feature**: Schema DB completo, entities JPA, auth OAuth2+JWT, tutte le REST API CRUD
- **Soluzione**: 7 tabelle PostgreSQL, entities con UUID, Spring Security OAuth2+PKCE, 20+ endpoint REST
- **Impatto**: ~40 file in 4 moduli (core, persistence, service, web)
- **Confidenza**: 🟢

## Contesto

Dopo lo scaffold (Fase 0), il backend ha la struttura ma nessuna logica. Questa fase implementa il cuore: schema DB con Flyway, entities JPA mappate, autenticazione Google OAuth2 con JWT RS256, e tutte le API REST CRUD per profile, foods, meals, pantry, preferences e weight.

---

## Blocco 1 — DB Schema (T1.1)

### Migration: `V002__create_schema.sql`

**Path**: `backend/grindfuel-persistence/src/main/resources/db/migration/V002__create_schema.sql`

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY,
    google_sub VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    last_login TIMESTAMP
);

-- User Profiles
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    age INT,
    height_cm DECIMAL(5,1),
    weight_kg DECIMAL(5,1),
    sex VARCHAR(10) CHECK (sex IN ('male', 'female')),
    activity_level VARCHAR(20) CHECK (activity_level IN ('sedentary','light','moderate','active','very_active')),
    goal VARCHAR(20) CHECK (goal IN ('cut','bulk','maintain')),
    target_kcal INT,
    target_protein_g INT,
    target_carbs_g INT,
    target_fat_g INT,
    target_water_ml INT,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Foods
CREATE TABLE foods (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    barcode VARCHAR(50),
    kcal_100g DECIMAL(6,1) NOT NULL,
    protein_100g DECIMAL(5,1) NOT NULL,
    carbs_100g DECIMAL(5,1) NOT NULL,
    fat_100g DECIMAL(5,1) NOT NULL,
    fiber_100g DECIMAL(5,1),
    source VARCHAR(50) NOT NULL CHECK (source IN ('usda','openfoodfacts','user','ai')),
    external_id VARCHAR(255),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_foods_name ON foods USING gin (to_tsvector('simple', name));
CREATE INDEX idx_foods_barcode ON foods(barcode) WHERE barcode IS NOT NULL;
CREATE INDEX idx_foods_source ON foods(source);

-- Meal Logs
CREATE TABLE meal_logs (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
    food_id UUID NOT NULL REFERENCES foods(id),
    grams DECIMAL(6,1) NOT NULL,
    kcal DECIMAL(6,1) NOT NULL,
    protein_g DECIMAL(5,1) NOT NULL,
    carbs_g DECIMAL(5,1) NOT NULL,
    fat_g DECIMAL(5,1) NOT NULL,
    raw_input TEXT,
    ai_parsed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_meal_logs_user_date ON meal_logs(user_id, date);

-- Pantry
CREATE TABLE pantry (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    food_id UUID NOT NULL REFERENCES foods(id),
    quantity DECIMAL(8,2),
    package_weight_g DECIMAL(7,1),
    is_infinite BOOLEAN NOT NULL DEFAULT false,
    low_threshold DECIMAL(5,1),
    UNIQUE(user_id, food_id)
);

-- User Preferences
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    preference_text TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('dislike','intolerance','preference','combination')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_preferences_user ON user_preferences(user_id);

-- Weight History
CREATE TABLE weight_history (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    weight_kg DECIMAL(5,1) NOT NULL,
    UNIQUE(user_id, date)
);

CREATE INDEX idx_weight_history_user_date ON weight_history(user_id, date);

-- Refresh Tokens
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    revoked BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
```

**Note**:
- Aggiunto `barcode` a `foods` per supporto Open Food Facts
- Aggiunto `fiber_100g` (opzionale, utile per completezza)
- Aggiunto `external_id` per referenza a OFF/USDA
- Aggiunto tabella `refresh_tokens` per gestione JWT refresh
- Full-text search index su `foods.name` con `gin`

---

## Blocco 2 — Entities JPA (T1.2)

### Modulo: grindfuel-core

**Entities da creare** in `dev.capa.grindfuel.core.entity`:

| File | Entity | Tabella |
|------|--------|---------|
| User.java | User | users |
| UserProfile.java | UserProfile | user_profiles |
| Food.java | Food | foods |
| MealLog.java | MealLog | meal_logs |
| PantryItem.java | PantryItem | pantry |
| UserPreference.java | UserPreference | user_preferences |
| WeightEntry.java | WeightEntry | weight_history |
| RefreshToken.java | RefreshToken | refresh_tokens |

**Enums** in `dev.capa.grindfuel.core.enums`:

| File | Enum | Valori |
|------|------|--------|
| Sex.java | Sex | MALE, FEMALE |
| ActivityLevel.java | ActivityLevel | SEDENTARY, LIGHT, MODERATE, ACTIVE, VERY_ACTIVE |
| Goal.java | Goal | CUT, BULK, MAINTAIN |
| MealType.java | MealType | BREAKFAST, LUNCH, DINNER, SNACK |
| FoodSource.java | FoodSource | USDA, OPENFOODFACTS, USER, AI |
| PreferenceCategory.java | PreferenceCategory | DISLIKE, INTOLERANCE, PREFERENCE, COMBINATION |

**DTOs** in `dev.capa.grindfuel.core.dto` (Java records):

| File | DTO | Uso |
|------|-----|-----|
| UserProfileDto.java | UserProfileDto | GET/PUT /api/profile |
| FoodDto.java | FoodDto | GET /api/foods |
| CreateFoodRequest.java | CreateFoodRequest | POST /api/foods |
| MealLogDto.java | MealLogDto | GET /api/meals |
| CreateMealRequest.java | CreateMealRequest | POST /api/meals |
| PantryItemDto.java | PantryItemDto | GET /api/pantry |
| CreatePantryRequest.java | CreatePantryRequest | POST /api/pantry |
| PreferenceDto.java | PreferenceDto | GET /api/preferences |
| CreatePreferenceRequest.java | CreatePreferenceRequest | POST /api/preferences |
| WeightEntryDto.java | WeightEntryDto | GET /api/stats/weight |
| MacroBudgetDto.java | MacroBudgetDto | GET /api/meals/budget |
| AuthRequest.java | AuthRequest | POST /api/auth/google |
| AuthResponse.java | AuthResponse | Risposta auth (accessToken, refreshToken) |
| RefreshRequest.java | RefreshRequest | POST /api/auth/refresh |

### Modulo: grindfuel-persistence

**Repositories** in `dev.capa.grindfuel.persistence.repository`:

| File | Repository | Note |
|------|-----------|------|
| UserRepository.java | JpaRepository<User, UUID> | findByGoogleSub() |
| UserProfileRepository.java | JpaRepository<UserProfile, UUID> | findByUserId() |
| FoodRepository.java | JpaRepository<Food, UUID> | searchByName(), findByBarcode() |
| MealLogRepository.java | JpaRepository<MealLog, UUID> | findByUserIdAndDate() |
| PantryItemRepository.java | JpaRepository<PantryItem, UUID> | findByUserId() |
| UserPreferenceRepository.java | JpaRepository<UserPreference, UUID> | findByUserId() |
| WeightEntryRepository.java | JpaRepository<WeightEntry, UUID> | findByUserIdAndDateBetween() |
| RefreshTokenRepository.java | JpaRepository<RefreshToken, UUID> | findByTokenHash(), revokeAllByUserId() |

---

## Blocco 3 — Auth (T1.3 + T1.4)

### Modulo: grindfuel-web

**Dipendenze da aggiungere** al POM di grindfuel-web:
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
</dependency>
<dependency>
    <groupId>com.google.api-client</groupId>
    <artifactId>google-api-client</artifactId>
    <version>2.6.0</version>
</dependency>
```

**File da creare**:

| File | Package | Responsabilità |
|------|---------|----------------|
| SecurityConfig.java | web.config | @EnableWebSecurity, filter chain, CORS |
| JwtService.java | web.security | Generazione/validazione JWT RS256 |
| JwtAuthFilter.java | web.security | OncePerRequestFilter, estrae JWT da header |
| GoogleTokenVerifier.java | web.security | Verifica id_token Google |
| AuthController.java | web.controller | POST /api/auth/google, /api/auth/refresh, /api/auth/logout |
| AuthService.java | service | Logica login/refresh/logout |

**Flusso**:
1. Client invia `{code, codeVerifier}` a `POST /api/auth/google`
2. Backend scambia code con Google → riceve id_token
3. Backend verifica id_token, estrae `sub`
4. Crea/trova User in DB
5. Genera access token JWT (15 min, RS256) + refresh token (30gg, in DB)
6. Ritorna `{accessToken, refreshToken, expiresIn}`

**application.yml** — aggiunte per security:
```yaml
grindfuel:
  security:
    jwt:
      private-key: classpath:keys/private.pem
      public-key: classpath:keys/public.pem
      access-token-ttl: 900        # 15 min in secondi
      refresh-token-ttl: 2592000   # 30 giorni in secondi
  google:
    client-id: ${GOOGLE_CLIENT_ID}
```

---

## Blocco 4 — REST API CRUD (T1.5–T1.10)

### T1.5 — Profile

| Metodo | Endpoint | Controller | Service method |
|--------|----------|-----------|----------------|
| GET | /api/profile | ProfileController | getProfile(userId) |
| PUT | /api/profile | ProfileController | updateProfile(userId, dto) |

### T1.6 — Foods

| Metodo | Endpoint | Controller | Service method |
|--------|----------|-----------|----------------|
| GET | /api/foods/search?q= | FoodController | searchFoods(query, pageable) |
| POST | /api/foods | FoodController | createFood(userId, dto) |
| GET | /api/foods/{id} | FoodController | getFood(id) |

### T1.7 — Meal Logs

| Metodo | Endpoint | Controller | Service method |
|--------|----------|-----------|----------------|
| POST | /api/meals | MealController | createMeal(userId, dto) |
| GET | /api/meals?date=YYYY-MM-DD | MealController | getMealsByDate(userId, date) |
| PUT | /api/meals/{id} | MealController | updateMeal(userId, id, dto) |
| DELETE | /api/meals/{id} | MealController | deleteMeal(userId, id) |
| GET | /api/meals/budget?date=YYYY-MM-DD | MealController | getBudget(userId, date) |

### T1.8 — Pantry

| Metodo | Endpoint | Controller | Service method |
|--------|----------|-----------|----------------|
| GET | /api/pantry | PantryController | getPantry(userId) |
| POST | /api/pantry | PantryController | addToPantry(userId, dto) |
| PUT | /api/pantry/{id} | PantryController | updatePantryItem(userId, id, dto) |
| DELETE | /api/pantry/{id} | PantryController | removePantryItem(userId, id) |

**Logica speciale pantry**: scalamento automatico dopo registrazione pasto (event/listener).

### T1.9 — Preferences

| Metodo | Endpoint | Controller | Service method |
|--------|----------|-----------|----------------|
| GET | /api/preferences | PreferenceController | getPreferences(userId) |
| POST | /api/preferences | PreferenceController | addPreference(userId, dto) |
| DELETE | /api/preferences/{id} | PreferenceController | removePreference(userId, id) |

### T1.10 — Weight + Stats

| Metodo | Endpoint | Controller | Service method |
|--------|----------|-----------|----------------|
| POST | /api/weight | WeightController | recordWeight(userId, dto) |
| GET | /api/stats/weight?from=&to= | StatsController | getWeightHistory(userId, from, to) |
| GET | /api/stats/macros?from=&to= | StatsController | getMacroHistory(userId, from, to) |
| DELETE | /api/account | AccountController | deleteAccount(userId) |

---

## Blocco 5 — Test (T1.11)

- **Unit test**: Mockito per service layer (calcolo macros, budget)
- **Integration test**: Testcontainers + @SpringBootTest per ogni controller
- **Copertura minima**: ogni endpoint happy path + 1 error case

---

## Ordine di implementazione

```
T1.1 (migration) → T1.2 (entities + repos) → T1.3 (security config) →
T1.4 (auth endpoints) → T1.5-T1.10 (CRUD in parallelo) → T1.11 (test)
```

## ⛔ Negative scope

- NON implementare logica AI (è Fase 2)
- NON implementare ricerca su Open Food Facts/USDA (è Fase 1B)
- NON implementare frontend (è Fase 3)
- NON implementare offline/sync (è Fase 5)

## Acceptance Criteria

1. **AC1**: `mvn clean verify` verde con Testcontainers (context loads + migration applicata)
2. **AC2**: POST /api/auth/google con token valido → ritorna JWT
3. **AC3**: GET /api/profile con JWT valido → 200 + profilo
4. **AC4**: POST /api/meals → salva pasto, ricalcola macros da food
5. **AC5**: GET /api/meals/budget → ritorna budget residuo
6. **AC6**: Pantry scalamento: dopo POST /api/meals, quantità pantry decresce
7. **AC7**: DELETE /api/account → elimina user + tutti i dati correlati (CASCADE)
8. **AC8**: Request senza JWT → 401 Unauthorized
9. **AC9**: Request con JWT di altro utente su risorsa → 403 Forbidden

## Rischi

1. **Chiavi RSA**: servono `private.pem` + `public.pem` per JWT RS256 — generarle in dev, in prod via env var
2. **Google Client ID**: serve un progetto GCP con OAuth consent screen configurato
3. **Full-text search**: l'indice GIN richiede che la colonna non sia vuota — gestire con COALESCE
