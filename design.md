# Design — GrindFuel 🔥

## Architettura generale

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Desktop)                       │
│  ┌─────────────────────────────────────────────────┐    │
│  │          Electron / Tauri Shell                   │    │
│  │  ┌───────────────────────────────────────────┐   │    │
│  │  │         Angular 18 (Frontend)              │   │    │
│  │  │  ┌─────────┐ ┌──────────┐ ┌───────────┐  │   │    │
│  │  │  │Dashboard│ │  Diario  │ │  Chat AI   │  │   │    │
│  │  │  └─────────┘ └──────────┘ └───────────┘  │   │    │
│  │  │  ┌─────────┐ ┌──────────┐ ┌───────────┐  │   │    │
│  │  │  │Dispensa │ │ Profilo  │ │Preferenze │  │   │    │
│  │  │  └─────────┘ └──────────┘ └───────────┘  │   │    │
│  │  └───────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────┘    │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTPS (JWT)
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   BACKEND (Cloud)                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │          Spring Boot 3 (Java 21)                   │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │
│  │  │Auth Layer│ │ REST API │ │ AI Service        │  │  │
│  │  │(OAuth2)  │ │(CRUD+BL) │ │(Gemini client)   │  │  │
│  │  └──────────┘ └──────────┘ └──────────────────┘  │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │
│  │  │Food DB   │ │Nutrition │ │ Sync/Offline      │  │  │
│  │  │Service   │ │Calculator│ │ Resolver          │  │  │
│  │  └──────────┘ └──────────┘ └──────────────────┘  │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │                               │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │              PostgreSQL 16                          │  │
│  └────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │   Google Gemini API     │
              │   (server-side only)    │
              └────────────────────────┘
```

## Stack tecnologico

| Layer | Tecnologia | Versione | Motivazione |
|-------|-----------|----------|-------------|
| Frontend | Angular | 18+ | Richiesto dall'utente, ecosystem maturo |
| Desktop shell | Electron | 31+ | Cross-platform, auto-update nativo, ampia community |
| Backend | Spring Boot | 3.3+ | Java 21, security integrata, ecosystem enterprise |
| Java | OpenJDK | 21 LTS | Virtual threads, pattern matching, records |
| Database | PostgreSQL | 16+ | Robusto, JSON support, full-text search |
| ORM | Spring Data JPA + Hibernate | 6.x | Standard Java, migrations con Flyway |
| Migrations | Flyway | 10+ | Versionamento schema DB |
| AI | Google Gemini API | gemini-2.0-flash | Costo/qualità ottimale per parsing NL |
| Auth | Spring Security OAuth2 | — | Google OAuth2 + PKCE |
| Build BE | Maven | 3.9+ | Standard Java |
| Build FE | Angular CLI + npm | — | Standard Angular |
| Packaging | electron-builder | — | Produce .exe, .dmg, .AppImage |

## Moduli backend (Maven multi-module)

```
grindfuel-backend/
├── pom.xml (parent)
├── grindfuel-core/          # Domain model, entities, DTOs
├── grindfuel-service/       # Business logic, AI integration
├── grindfuel-web/           # REST controllers, security config
├── grindfuel-persistence/   # Repository, Flyway migrations
└── grindfuel-ai/            # Gemini client, prompt templates, parsing
```

## Schema database

### Tabella: users
| Colonna | Tipo | Note |
|---------|------|------|
| id | UUID (PK) | Generato server-side |
| google_sub | VARCHAR(255) UNIQUE | Subject ID da Google (identificatore stabile) |
| created_at | TIMESTAMP | |
| last_login | TIMESTAMP | |

### Tabella: user_profiles
| Colonna | Tipo | Note |
|---------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| age | INT | |
| height_cm | DECIMAL(5,1) | |
| weight_kg | DECIMAL(5,1) | |
| sex | VARCHAR(10) | male/female |
| activity_level | VARCHAR(20) | sedentary/light/moderate/active/very_active |
| goal | VARCHAR(20) | cut/bulk/maintain |
| target_kcal | INT | Calcolato o manuale |
| target_protein_g | INT | |
| target_carbs_g | INT | |
| target_fat_g | INT | |
| target_water_ml | INT | |
| updated_at | TIMESTAMP | |

### Tabella: foods
| Colonna | Tipo | Note |
|---------|------|------|
| id | UUID (PK) | |
| name | VARCHAR(255) | |
| kcal_100g | DECIMAL(6,1) | |
| protein_100g | DECIMAL(5,1) | |
| carbs_100g | DECIMAL(5,1) | |
| fat_100g | DECIMAL(5,1) | |
| source | VARCHAR(50) | usda/openfoodfacts/user/ai |
| created_by | UUID (FK → users, nullable) | NULL = globale |

### Tabella: meal_logs
| Colonna | Tipo | Note |
|---------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| date | DATE | |
| meal_type | VARCHAR(20) | breakfast/lunch/dinner/snack |
| food_id | UUID (FK → foods) | |
| grams | DECIMAL(6,1) | |
| kcal | DECIMAL(6,1) | Calcolato |
| protein_g | DECIMAL(5,1) | Calcolato |
| carbs_g | DECIMAL(5,1) | Calcolato |
| fat_g | DECIMAL(5,1) | Calcolato |
| raw_input | TEXT | Testo originale dell'utente |
| ai_parsed | BOOLEAN | Se parsato da AI |
| created_at | TIMESTAMP | |

### Tabella: pantry
| Colonna | Tipo | Note |
|---------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| food_id | UUID (FK → foods) | |
| quantity | DECIMAL(8,2) | Numero confezioni (NULL = ∞) |
| package_weight_g | DECIMAL(7,1) | Peso singola confezione |
| is_infinite | BOOLEAN DEFAULT false | Flag "∞" |
| low_threshold | DECIMAL(5,1) | Alert sotto questa quantità |

### Tabella: user_preferences
| Colonna | Tipo | Note |
|---------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| preference_text | TEXT | "Non mi piace il tonno con la maionese" |
| category | VARCHAR(50) | dislike/intolerance/preference/combination |
| created_at | TIMESTAMP | |

### Tabella: weight_history
| Colonna | Tipo | Note |
|---------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| date | DATE | |
| weight_kg | DECIMAL(5,1) | |

## API REST (principali)

| Metodo | Endpoint | Descrizione |
|--------|----------|-------------|
| POST | /api/auth/google | Exchange Google token → JWT |
| POST | /api/auth/refresh | Refresh JWT |
| GET | /api/profile | Profilo utente |
| PUT | /api/profile | Aggiorna profilo |
| POST | /api/meals/parse | Input NL → AI parsing → structured food items |
| POST | /api/meals | Salva pasto (dopo conferma utente) |
| GET | /api/meals?date=YYYY-MM-DD | Pasti del giorno |
| PUT | /api/meals/{id} | Modifica pasto manuale |
| DELETE | /api/meals/{id} | Elimina pasto |
| GET | /api/meals/budget?date=YYYY-MM-DD | Budget macro rimasto |
| POST | /api/meals/suggest | AI suggerisce cosa mangiare |
| GET | /api/pantry | Lista dispensa |
| POST | /api/pantry | Aggiungi a dispensa |
| PUT | /api/pantry/{id} | Aggiorna quantità |
| GET | /api/foods/search?q= | Cerca alimenti |
| POST | /api/foods | Aggiungi alimento custom |
| GET | /api/preferences | Lista preferenze |
| POST | /api/preferences | Aggiungi preferenza |
| DELETE | /api/preferences/{id} | Rimuovi preferenza |
| GET | /api/stats/weight?from=&to= | Storico peso |
| GET | /api/stats/macros?from=&to= | Storico macro |
| POST | /api/weight | Registra peso |
| DELETE | /api/account | Cancella account + tutti i dati |

## Sicurezza

### Flusso autenticazione (OAuth2 + PKCE)

```
1. Client genera code_verifier + code_challenge (SHA256)
2. Client apre browser → Google OAuth consent screen
   (redirect_uri = http://localhost:{PORT}/callback)
3. Utente autorizza → Google redirect con authorization_code
4. Client invia code + code_verifier al backend
5. Backend scambia code con Google → riceve id_token
6. Backend verifica id_token, estrae google_sub
7. Backend crea/trova utente, genera JWT (access + refresh)
8. Client usa JWT per tutte le chiamate successive
```

### Token strategy
- Access token: 15 min TTL, signed JWT (RS256)
- Refresh token: 30 giorni, rotazione ad ogni uso, stored in DB
- Revocazione: logout invalida tutti i refresh token dell'utente

### Protezioni
- CORS: solo `http://localhost:*` (Electron)
- Rate limiting: 100 req/min per utente
- Input sanitization: Bean Validation + custom validators
- SQL injection: JPA parametrizzato (mai query string concatenate)
- Gemini API key: solo server-side, mai esposta al client

## AI Integration (Gemini)

### Parsing pasti (F1)

Prompt template:
```
Sei un nutrizionista. L'utente descrive cosa ha mangiato.
Estrai una lista strutturata JSON con: alimento, grammi stimati, note.
Applica conversioni: cotto→crudo (÷2.5), volumi standard, frazioni.
Se non sei sicuro dei grammi, stima il valore più probabile e segnala "estimated: true".

Input utente: "{user_input}"
Contesto dispensa: {pantry_summary}
Output: JSON array
```

### Suggerimenti pasti (F5)

Prompt template:
```
Budget macro rimasto oggi: {remaining_budget}
Dispensa disponibile: {pantry_items}
Preferenze utente (NON proporre): {preferences}
Pasto da suggerire: {meal_type}
Suggerisci 2-3 opzioni concrete con grammature esatte.
```

## Frontend (Angular)

### Struttura moduli
```
grindfuel-frontend/
├── src/app/
│   ├── core/              # Auth, interceptors, guards
│   ├── shared/            # Componenti riusabili, pipes
│   ├── features/
│   │   ├── dashboard/     # Grafici, overview giorno
│   │   ├── diary/         # Registro alimentare + chat AI
│   │   ├── pantry/        # Gestione dispensa
│   │   ├── profile/       # Profilo corporeo + target
│   │   ├── preferences/   # Lesson learned / preferenze
│   │   └── stats/         # Grafici storici, trend
│   └── app.routes.ts
├── electron/              # Main process Electron
│   ├── main.ts
│   ├── preload.ts
│   └── auto-updater.ts
└── package.json
```

### Librerie frontend
- **Angular Material** — componenti UI professionali
- **Chart.js** (o ng2-charts) — grafici andamento
- **Angular CDK** — drag&drop, virtual scroll

## Offline mode

- IndexedDB locale per cache pasti non ancora sincronizzati
- Queue di sync: quando torna la connessione, push al backend
- Conflict resolution: last-write-wins (il client ha sempre ragione per i propri dati)
- Indicatore visivo "offline" / "syncing" / "synced"

## Deploy (backend)

Opzioni ordinate per semplicità/costo:

| Opzione | Pro | Contro | Costo stimato |
|---------|-----|--------|---------------|
| **Railway.app** | Zero config, PostgreSQL incluso, auto-deploy da Git | Vendor lock-in leggero | ~$5-10/mese |
| **Fly.io** | Container Docker, geo-distributed, PostgreSQL managed | Config iniziale | ~$5-10/mese |
| **Render** | Semplicissimo, free tier | Cold starts su free | $0-7/mese |
| **VPS (Hetzner)** | Controllo totale, economico | Manutenzione manuale | ~€5/mese |
| **AWS (ECS/RDS)** | Enterprise, scalabile | Complesso, costoso per hobby | $20+/mese |

**Raccomandazione**: Railway o Render per iniziare (deploy in 5 min da Git), migrare se serve scalare.

## Repository structure (monorepo)

```
GrindFuel/
├── README.md
├── .gitignore
├── .kiro/                    # Agenti AI per lo sviluppo
│   ├── agents/
│   ├── steering/
│   └── settings/
├── backend/                  # Maven multi-module
│   ├── pom.xml
│   ├── grindfuel-core/
│   ├── grindfuel-service/
│   ├── grindfuel-web/
│   ├── grindfuel-persistence/
│   └── grindfuel-ai/
├── frontend/                 # Angular + Electron
│   ├── package.json
│   ├── angular.json
│   ├── electron/
│   └── src/
├── docs/                     # Spec, ADR, diagrammi
│   ├── requirements.md
│   ├── design.md
│   └── adr/
└── docker-compose.yml        # Dev locale (PostgreSQL)
```
