# FASE-0-SCAFFOLD — Test Cases

## Matrice AC → Test Case

| AC | Test Case |
|----|-----------|
| AC1 | TC-001 |
| AC2 | TC-002 |
| AC3 | TC-003, TC-004 |
| AC4 | TC-005 |
| AC5 | TC-006 |
| AC6 | TC-007 |
| AC7 | TC-008, TC-009 |
| AC8 | TC-010 |
| AC9 | TC-015, TC-016, TC-017 |
| AC10 | TC-016 |
| AC11 | TC-011 |

---

## TC-001 — Maven build compila senza errori

- **Priorità**: 🔴 Critica
- **Tipo**: Build
- **Precondizioni**: Java 21 installato, Maven 3.9+, repo clonato
- **Passi**:
  1. `cd backend`
  2. `mvn clean install -DskipTests`
- **Risultato atteso**: BUILD SUCCESS. Artefatti generati in ogni modulo `target/`:
  - `grindfuel-core-0.1.0-SNAPSHOT.jar`
  - `grindfuel-persistence-0.1.0-SNAPSHOT.jar`
  - `grindfuel-service-0.1.0-SNAPSHOT.jar`
  - `grindfuel-ai-0.1.0-SNAPSHOT.jar`
  - `grindfuel-web-0.1.0-SNAPSHOT.jar`

---

## TC-002 — Smoke test con Testcontainers

- **Priorità**: 🔴 Critica
- **Tipo**: Integration
- **Precondizioni**: Java 21, Maven 3.9+, Docker in esecuzione
- **Passi**:
  1. `cd backend`
  2. `mvn clean verify`
- **Risultato atteso**: `GrindFuelApplicationTests.contextLoads()` PASSED. Spring context si avvia con PostgreSQL Testcontainers, Flyway esegue migration placeholder.
- **Dati**: Testcontainers crea un container PostgreSQL 16-alpine temporaneo

---

## TC-003 — Backend si avvia con docker-compose

- **Priorità**: 🔴 Critica
- **Tipo**: E2E locale
- **Precondizioni**: Docker + Docker Compose installati, nessun servizio su porta 5433
- **Passi**:
  1. `docker compose up -d`
  2. Verificare container running: `docker ps | grep grindfuel-db`
  3. `cd backend && mvn spring-boot:run -pl grindfuel-web`
  4. `curl http://localhost:8080/actuator/health`
- **Risultato atteso**:
  - Container `grindfuel-db` in stato healthy
  - Applicazione avviata senza errori
  - Health endpoint risponde: `{"status":"UP"}`

---

## TC-004 — Actuator info endpoint risponde

- **Priorità**: 🟡 Alta
- **Tipo**: E2E locale
- **Precondizioni**: Backend avviato (come TC-003)
- **Passi**:
  1. `curl http://localhost:8080/actuator/info`
- **Risultato atteso**: Risposta HTTP 200 (body può essere vuoto `{}`)

---

## TC-005 — Frontend Angular build

- **Priorità**: 🔴 Critica
- **Tipo**: Build
- **Precondizioni**: Node.js 20 LTS, npm installato
- **Passi**:
  1. `cd frontend`
  2. `npm install`
  3. `npm run build`
- **Risultato atteso**:
  - Build senza errori
  - Directory `dist/grindfuel/browser/` contiene `index.html`
  - Nessun warning critico (solo deprecation Angular opzionali ok)

---

## TC-006 — Angular dev server

- **Priorità**: 🟡 Alta
- **Tipo**: Dev server
- **Precondizioni**: `npm install` completato
- **Passi**:
  1. `cd frontend && npm start`
  2. Attendere compilazione
  3. Aprire `http://localhost:4200` in browser
- **Risultato atteso**:
  - Compilazione senza errori
  - Pagina Angular di default visibile (testo "grindfuel app is running" o equivalente)
  - Hot reload funzionante (modificare `app.component.html` → aggiornamento automatico)

---

## TC-007 — Electron shell si apre

- **Priorità**: 🟡 Alta
- **Tipo**: Desktop
- **Precondizioni**: Angular dev server attivo su porta 4200, Electron installato
- **Passi**:
  1. In un terminale separato: `cd frontend && npm run electron`
- **Risultato atteso**:
  - Finestra desktop si apre
  - Titolo finestra: "GrindFuel"
  - Contenuto: pagina Angular (stessa di localhost:4200)
  - DevTools aperti (siamo in dev mode)
  - Dimensione minima finestra: 800x600

---

## TC-008 — CI backend job verde

- **Priorità**: 🔴 Critica
- **Tipo**: CI/CD
- **Precondizioni**: Codice pushato su branch con PR verso main
- **Passi**:
  1. Creare PR verso main
  2. Attendere esecuzione GitHub Actions
  3. Verificare job "Build Backend"
- **Risultato atteso**:
  - Job completa con ✅
  - Step "Build & Test" esegue `mvn clean verify` con successo
  - PostgreSQL service container avviato e raggiungibile

---

## TC-009 — CI frontend job verde

- **Priorità**: 🔴 Critica
- **Tipo**: CI/CD
- **Precondizioni**: Codice pushato su branch con PR verso main
- **Passi**:
  1. Creare PR verso main
  2. Attendere esecuzione GitHub Actions
  3. Verificare job "Build Frontend"
- **Risultato atteso**:
  - Job completa con ✅
  - `npm ci` installa dipendenze
  - `npm run build` genera dist/
  - `npm run test -- --watch=false` passa (test di default Angular)

---

## TC-010 — Struttura cartelle completa

- **Priorità**: 🟡 Alta
- **Tipo**: Strutturale
- **Precondizioni**: Repo clonato post-implementazione
- **Passi**:
  1. Verificare esistenza directory backend:
     ```bash
     ls backend/grindfuel-core/src/main/java/dev/capa/grindfuel/core/
     ls backend/grindfuel-persistence/src/main/java/dev/capa/grindfuel/persistence/
     ls backend/grindfuel-persistence/src/main/resources/db/migration/
     ls backend/grindfuel-service/src/main/java/dev/capa/grindfuel/service/
     ls backend/grindfuel-ai/src/main/java/dev/capa/grindfuel/ai/
     ls backend/grindfuel-web/src/main/java/dev/capa/grindfuel/web/
     ls backend/grindfuel-web/src/test/java/dev/capa/grindfuel/web/
     ```
  2. Verificare esistenza directory frontend:
     ```bash
     ls frontend/src/app/core/services/
     ls frontend/src/app/core/interceptors/
     ls frontend/src/app/core/guards/
     ls frontend/src/app/shared/components/
     ls frontend/src/app/features/dashboard/
     ls frontend/src/app/features/diary/
     ls frontend/src/app/features/pantry/
     ls frontend/src/app/features/profile/
     ls frontend/src/app/features/preferences/
     ls frontend/src/app/features/stats/
     ls frontend/electron/
     ```
  3. Verificare file chiave:
     ```bash
     test -f docker-compose.yml
     test -f README.md
     test -f .github/workflows/ci.yml
     test -f backend/pom.xml
     test -f frontend/package.json
     test -f frontend/angular.json
     test -f frontend/electron/main.ts
     test -f frontend/electron/preload.ts
     ```
- **Risultato atteso**: Tutti i path esistono, nessun `No such file or directory`

---

## TC-011 — Errore chiaro senza PostgreSQL

- **Priorità**: 🟡 Alta
- **Tipo**: Error handling
- **Precondizioni**: Docker compose NON avviato, nessun PostgreSQL su porta 5433
- **Passi**:
  1. `cd backend`
  2. `mvn spring-boot:run -pl grindfuel-web`
- **Risultato atteso**:
  - L'applicazione fallisce all'avvio
  - Messaggio nel log contiene indicazione chiara: `Connection refused` o `Unable to obtain connection` verso `localhost:5433`
  - NON produce solo stack trace criptico senza contesto

---

## TC-012 — Docker volume isolato

- **Priorità**: 🟡 Alta
- **Tipo**: Isolamento
- **Precondizioni**: docker compose up eseguito
- **Passi**:
  1. `docker volume ls | grep grindfuel`
  2. `docker network ls | grep grindfuel`
- **Risultato atteso**:
  - Volume: `grindfuel-pgdata` presente
  - Network: `grindfuel-net` presente
  - Nessuna risorsa Docker di altri progetti referenziata

---

## TC-013 — Nessun conflitto porta con servizi esistenti

- **Priorità**: 🟡 Alta
- **Tipo**: Isolamento
- **Precondizioni**: Nessun altro servizio GrindFuel avviato
- **Passi**:
  1. `ss -tlnp | grep 5433` (prima di docker compose up → vuoto)
  2. `docker compose up -d`
  3. `ss -tlnp | grep 5433` (dopo → docker-proxy)
- **Risultato atteso**:
  - Prima: porta 5433 libera
  - Dopo: porta 5433 occupata solo da docker-proxy per grindfuel-db
  - Porta 5432 NON toccata

---

## TC-014 — Dipendenze Maven senza cicli

- **Priorità**: 🟡 Alta
- **Tipo**: Architettura
- **Precondizioni**: Build completata
- **Passi**:
  1. `cd backend`
  2. `mvn dependency:tree -pl grindfuel-web`
- **Risultato atteso**:
  - Grafo dipendenze: core ← persistence ← service ← ai ← web
  - Nessuna dipendenza circolare
  - Nessun modulo dipende da web

---

## TC-015 — Capacitor sync

- **Priorità**: 🟡 Alta
- **Tipo**: Build mobile
- **Precondizioni**: `npm install` e `npm run build` completati, Capacitor inizializzato
- **Passi**:
  1. `cd frontend`
  2. `npm run build`
  3. `npx cap sync`
- **Risultato atteso**:
  - Sync completa senza errori
  - `android/app/src/main/assets/public/index.html` esiste
  - `ios/App/App/public/index.html` esiste

---

## TC-016 — Progetto Android compila

- **Priorità**: 🟡 Alta
- **Tipo**: Build mobile
- **Precondizioni**: Android Studio installato, cap sync eseguito
- **Passi**:
  1. `npx cap open android`
  2. In Android Studio: Build → Make Project
- **Risultato atteso**:
  - Build Gradle completa senza errori
  - APK generabile (non firmato, per dev)

---

## TC-017 — Capacitor config corretta

- **Priorità**: 🟡 Alta
- **Tipo**: Strutturale
- **Precondizioni**: Repo clonato post-implementazione
- **Passi**:
  1. Verificare `frontend/capacitor.config.ts` esiste
  2. Verificare `appId` = `dev.capa.grindfuel`
  3. Verificare `webDir` = `dist/grindfuel/browser`
- **Risultato atteso**: Tutti i valori corretti, file parsabile senza errori TypeScript
