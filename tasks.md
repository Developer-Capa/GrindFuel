# Tasks — GrindFuel

## Fase 0 — Setup progetto ✅
- [x] T0.1: Creare repo `Developer-Capa/GrindFuel` su GitHub (privato)
- [x] T0.2: Struttura monorepo (backend/, frontend/, docs/, .kiro/)
- [x] T0.3: Setup Maven parent POM (Java 21, Spring Boot 3.3, moduli)
- [x] T0.4: Setup Angular 18 + Electron + Capacitor scaffold
- [x] T0.5: docker-compose.yml con PostgreSQL 16 (porta 5433, isolato)
- [x] T0.6: Configurazione .kiro/ con agenti per il progetto
- [x] T0.7: CI/CD base (GitHub Actions: build BE + build FE)

## Fase 1 — Backend core
- [ ] T1.1: Flyway migrations — schema iniziale (users, user_profiles, foods, meal_logs, pantry, user_preferences, weight_history)
- [ ] T1.2: Entities JPA + Repository
- [ ] T1.3: Spring Security — Google OAuth2 + PKCE + JWT (access/refresh)
- [ ] T1.4: REST API — Auth endpoints (login, refresh, logout)
- [ ] T1.5: REST API — Profile CRUD
- [ ] T1.6: REST API — Foods search + CRUD
- [ ] T1.7: REST API — Meal logs CRUD
- [ ] T1.8: REST API — Pantry CRUD (con logica ∞ e scalamento)
- [ ] T1.9: REST API — Preferences CRUD
- [ ] T1.10: REST API — Weight history + Stats endpoints
- [ ] T1.11: Test unitari + integration test (JUnit 5, Testcontainers)

## Fase 1B — Food Database (Open Food Facts + USDA)
- [ ] T1B.1: Client Open Food Facts API (ricerca per nome, barcode, macros)
- [ ] T1B.2: Client USDA FoodData Central API (alimenti generici base)
- [ ] T1B.3: Service di importazione — popolare tabella `foods` da OFF + USDA
- [ ] T1B.4: Strategia di caching — cache locale alimenti cercati (evitare hit API ripetuti)
- [ ] T1B.5: Migration seed — import iniziale alimenti comuni IT (~500 prodotti base)
- [ ] T1B.6: Normalizzazione dati — unificazione formato OFF/USDA/user/ai nel modello `foods`
- [ ] T1B.7: Ricerca fuzzy — search endpoint con fallback: locale → OFF → USDA
- [ ] T1B.8: Barcode scan endpoint — POST /api/foods/barcode/{ean} → lookup OFF
- [ ] T1B.9: Test con mock API (WireMock per OFF e USDA)

## Fase 2 — AI Integration
- [ ] T2.1: Modulo grindfuel-ai — client Gemini (Spring WebClient)
- [ ] T2.2: Prompt template — parsing pasto (NL → JSON strutturato)
- [ ] T2.3: Endpoint POST /api/meals/parse — orchestrazione AI + lookup food DB
- [ ] T2.4: Prompt template — suggerimento pasti (budget + dispensa + preferenze)
- [ ] T2.5: Endpoint POST /api/meals/suggest
- [ ] T2.6: Gestione errori AI (timeout, risposta malformata, retry)
- [ ] T2.7: Test con mock Gemini (WireMock)

## Fase 3 — Frontend core
- [ ] T3.1: Setup Angular Material + tema "nutrizionista professionale"
- [ ] T3.2: Core module — Auth service, HTTP interceptor (JWT), Guards
- [ ] T3.3: Login page — Google OAuth flow (apertura browser da Electron/Capacitor)
- [ ] T3.4: Dashboard — overview giornaliero (macro progress bars, pasti registrati)
- [ ] T3.5: Diary — chat AI input + lista pasti + modifica manuale inline
- [ ] T3.6: Diary — ricalcolo real-time su modifica manuale
- [ ] T3.7: Pantry — lista, aggiungi, modifica quantità, badge "∞"
- [ ] T3.8: Profile — form dati corporei + target (auto-calcolo o manuale)
- [ ] T3.9: Preferences — lista + aggiungi + cancella
- [ ] T3.10: Stats — grafici peso (line chart), macro trend (bar chart), aderenza %
- [ ] T3.11: Barcode scanner (camera via Capacitor) → ricerca alimento

## Fase 4 — Packaging & Store
- [ ] T4.1: Electron main process + preload script (già scaffold)
- [ ] T4.2: Deep link handler per OAuth callback (localhost redirect)
- [ ] T4.3: Auto-updater (electron-updater + GitHub Releases)
- [ ] T4.4: Build Electron: Windows (.exe NSIS), macOS (.dmg), Linux (.AppImage)
- [ ] T4.5: Signing (Windows code signing, macOS notarization) — opzionale v1
- [ ] T4.6: Capacitor build Android (APK/AAB) → Google Play Store
- [ ] T4.7: Capacitor build iOS (IPA) → Apple App Store
- [ ] T4.8: Test packaging su tutte le piattaforme

## Fase 5 — Offline + Sync
- [ ] T5.1: IndexedDB service (Angular) — cache pasti offline
- [ ] T5.2: Sync queue — push pasti al backend quando online
- [ ] T5.3: Conflict resolution (last-write-wins)
- [ ] T5.4: Indicatore UI (offline/syncing/synced)
- [ ] T5.5: Test offline scenario

## Fase 6 — Polish + Deploy
- [ ] T6.1: Deploy backend su Railway/Render (auto-deploy da main)
- [ ] T6.2: PostgreSQL managed (Railway/Render addon)
- [ ] T6.3: Configurazione Google OAuth credentials (produzione)
- [ ] T6.4: Prima release GitHub (v0.1.0) — eseguibili per 3 OS + store
- [ ] T6.5: README completo con screenshot
- [ ] T6.6: UX review — dark mode, responsive, animazioni
- [ ] T6.7: Web hosting SPA (Vercel/Render) — versione browser

## Fase 7 — Agenti Kiro per il progetto ✅
- [x] T7.1: Agente `grindfuel-developer-be` — sviluppo backend Java
- [x] T7.2: Agente `grindfuel-developer-fe` — sviluppo frontend Angular + Electron
- [x] T7.3: Agente `grindfuel-architect` — decisioni architetturali, ADR, API contract
- [x] T7.4: Agente `grindfuel-ai-specialist` — prompt engineering, tuning Gemini
- [x] T7.5: Steering prodotto (.kiro/steering/product.md)
- [x] T7.6: Workflow di sviluppo (analisi → implementa → test → review)

---

## Priorità

| Fase | Priorità | Dipendenze |
|------|----------|------------|
| 0 | ✅ Fatto | — |
| 1 | 🔴 Critica | Fase 0 |
| 1B | 🔴 Critica | T1.1, T1.2, T1.6 |
| 2 | 🔴 Critica | T1.2, T1.7, T1B |
| 3 | 🟡 Alta | T1.3, T1.4 (auth) |
| 4 | 🟡 Alta | Fase 3 |
| 5 | 🟢 Media | Fase 3, Fase 4 |
| 6 | 🟢 Media | Fase 1-4 |
| 7 | ✅ Fatto | — |

## Fonti dati alimenti

| Fonte | Tipo | Costo | Uso |
|-------|------|-------|-----|
| **Open Food Facts** | Prodotti branded, barcode (EAN), 3M+ prodotti | Gratuita, open-source | Fonte primaria |
| **USDA FoodData Central** | Alimenti generici (riso, pollo, frutta...), lab-grade | Gratuita, API pubblica | Base di qualità per generici |
| **User-created** | Alimenti custom aggiunti dall'utente | — | Personalizzazioni |
| **AI-generated** | Alimenti stimati da Gemini quando non trovati | — | Fallback ultima risorsa |

### Strategia di ricerca (waterfall)

```
Utente cerca "Barilla spaghetti n.5"
  1. Cache locale (tabella foods) → trovato? ✅ ritorna
  2. Open Food Facts API → trovato? ✅ salva in cache + ritorna
  3. USDA FoodData Central → trovato? ✅ salva in cache + ritorna
  4. AI estimation (Gemini) → stima + flag "estimated: true"
```

## Note

- Fase 1B (Food DB) può procedere in parallelo alla Fase 1 dopo T1.2
- La Fase 2 (AI) è il cuore differenziante — dopo CRUD + food DB base
- Electron packaging (Fase 4) include ora anche store mobile
- Open Food Facts richiede User-Agent con nome app e contatto (regola loro)
- USDA richiede API key gratuita (registrazione su fdc.nal.usda.gov)
- Il barcode scanner mobile usa la camera via Capacitor Barcode Scanner plugin
