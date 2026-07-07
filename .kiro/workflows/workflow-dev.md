---
name: workflow-dev
description: Workflow di sviluppo fullstack — dalla analisi all'implementazione con test e review.
---

# Workflow: Development

- TASK_ID=<da utente>
- AGENT_NAME=grindfuel-developer-be (o grindfuel-developer-fe in base al task)
- Obiettivo: implementare una feature o fix con test

## Variabili
- Leggi le variabili dal file `.kiro/settings/.env`

> **VINCOLO AUTONOMIA**: NON chiedere conferma tra step se confidenza 🟢 — presenta riepilogo conciso e prosegui. FERMATI solo se: gate fallisce, confidenza 🟡/🔴, o decisione di design non ovvia.

> **📋 Progress update**: ad ogni cambio di fase, aggiorna `docs/tasks/{TASK_ID}/session-state-{AGENT_NAME}.md`.

---

## FASE 1 — Preparazione

1. Consulta `kb/INDEX.md` per knowledge rilevante
2. Leggi `kb/operativo/lessons-index.yaml` per pattern noti correlati
3. Crea cartella: `docs/tasks/{TASK_ID}/`

---

## FASE 1b — Requirement Check

> ⛔ **BLOCCANTE**: esegui PRIMA di investigare codice. Se il requirement esiste, NON fare analisi autonoma.

Cerca `requirement.md` in:
1. `docs/tasks/{TASK_ID}/requirement.md`
2. Issue GitHub (allegati)

**Se TROVATO**:
1. Leggi per intero
2. Verifica comprensibilità
3. Crea `docs/tasks/{TASK_ID}/analisi.md` con recap e piano
4. **SALTA FASE 2** → vai a FASE 3

**Se NON TROVATO** → prosegui a FASE 2.

---

## FASE 2 — Analisi (solo se requirement NON trovato)

1. Leggi la descrizione del task
2. Analizza codice coinvolto (entry point, flusso, schema DB)
3. Identifica file da modificare/creare
4. Genera `docs/tasks/{TASK_ID}/analisi.md`

**Confidence gate**: 🟢 → prosegui. 🟡/🔴 → FERMATI con domande specifiche.

---

## FASE 3 — Implementazione

### 3a. Branch

```bash
git checkout -b feature/{TASK_ID}-<breve-descrizione>
```

### 3b. Codice

Implementa seguendo il requirement/analisi:
- **Backend**: entities, migration Flyway, repository, service, controller, DTO
- **Frontend**: componenti, servizi, routing, template
- **AI**: prompt template, parsing logic
- Rispetta le convenzioni in `.kiro/steering/product.md`

### 3c. Test unitari

- Backend: JUnit 5 + Mockito, un test per service/controller
- Frontend: Jasmine/Karma per componenti e servizi
- AI: test con mock Gemini response

### 3d. Test integrazione (backend — OBBLIGATORIO se endpoint o service complesso)

- `@SpringBootTest` + `@AutoConfigureMockMvc` + Testcontainers (PostgreSQL)
- Minimo: happy path + errore + caso limite
- Skip ammesso SOLO per: mapper pura, enum, config → documenta motivazione

### 3e. Build gate

```bash
# Backend
cd backend && mvn clean verify -B

# Frontend
cd frontend && ng build --configuration production
```

> **⛔ GATE**: build DEVE essere verde. Se fallisce → FERMATI con errore.

---

## FASE 4 — Verifica

### 4a. Self-review

Rileggi tutto il codice prodotto:
1. Coerenza con requirement/analisi
2. Nessun TODO/placeholder dimenticato
3. Nessun import inutilizzato
4. Naming consistente
5. Edge case gestiti
6. Errori gestiti gracefully (no 500 generici)

### 4b. Test pass

```bash
cd backend && mvn test -B
cd frontend && ng test --watch=false --browsers=ChromeHeadless
```

### 4c. Migration check (se DB modificato)

Verifica che la migration Flyway:
- Sia idempotente (IF NOT EXISTS)
- Non alteri dati esistenti in modo distruttivo
- Abbia il naming corretto: `V{NNN}__{description}.sql`

---

## 🔶 CHECKPOINT — Validazione implementazione

FERMATI. Presenta:
- File modificati/creati (tabella)
- Test scritti e risultato
- Build status
- Domande aperte

Domanda: "L'implementazione è completa. Vuoi che faccia push del branch?"

---

## FASE 5 — Commit e push

```bash
git add <file-modificati>
git commit -m "feat({TASK_ID}): <descrizione>"
```

> ⚠️ Push SOLO dopo conferma utente:
```bash
git push -u origin feature/{TASK_ID}-<breve-descrizione>
```

---

## FASE 6 — Recap e chiusura

1. Genera `docs/tasks/{TASK_ID}/implementation-summary.md`:
   - File modificati
   - Test scritti
   - Migration (se presente)
   - Come verificare manualmente

2. KB Extract:
   - Pattern tecnici nuovi → `kb/`
   - Aggiorna `kb/INDEX.md`

3. Session-state → COMPLETED
