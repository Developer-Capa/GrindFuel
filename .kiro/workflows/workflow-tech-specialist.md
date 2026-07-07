---
name: workflow-tech-specialist
description: Analisi tecnica di un task — produce requirement.md con interventi puntuali file per file.
---

# Workflow: Tech Specialist — Analisi tecnica

- TASK_ID=<da utente>
- AGENT_NAME=grindfuel-tech-specialist
- Obiettivo: analizzare un task e produrre `requirement.md` con interventi puntuali

## Variabili
- Leggi le variabili dal file `.kiro/settings/.env`

> **VINCOLO**: il flusso è **1 → 2 → 🔶 CP1 → 3 → 🔶 CP2 → 4 → 🔶 CP3 → 5**. L'agent si ferma ad ogni checkpoint e prosegue solo dopo conferma esplicita.

> **📋 Progress update**: ad ogni 🔶 CHECKPOINT, aggiorna `docs/tasks/{TASK_ID}/session-state-{AGENT_NAME}.md`.

---

## Fase 1 — Acquisizione e Comprensione

1. Leggi la descrizione del task (issue GitHub, richiesta utente, spec)
2. Se ci sono allegati/screenshot → scaricali e analizzali
3. Comprendi: comportamento atteso vs attuale (se bug) o feature richiesta
4. Identifica modulo/progetto coinvolto (backend, frontend, AI, DB)

## Fase 2 — Analisi Codice

**Strategia di ricerca codice** (in ordine):

1. **Locale** — cerca nel workspace con `grep`, `glob`:
   - `backend/` — Spring Boot modules
   - `frontend/` — Angular app + Electron
2. **Git history** — `git log`, `git blame` per storia recente dei file coinvolti
3. **KB** — consulta `kb/INDEX.md` per knowledge di dominio

**Cosa analizzare**:
- Entry point (controller REST, componente Angular, servizio)
- Flusso: controller → service → repository/Gemini
- Per ogni componente: codice, cosa fa, punto di intervento
- Schema DB impattato (tabelle, colonne, migration necessarie)

---

## 🔶 CHECKPOINT 1 — Validazione Analisi

FERMATI. Presenta:
- Executive summary del problema (2-3 righe)
- Punti con confidenza < 🟢 e domanda specifica

Se TUTTI 🟢 → riepilogo conciso e chiedi: "Procedo con la generazione del requirement?"

---

## Fase 3 — Generazione Requirements

Genera `docs/tasks/{TASK_ID}/requirement.md`:

```markdown
# {TASK_ID} — {Titolo}

## Executive Summary
- **Problema/Feature**: <1 riga>
- **Soluzione**: <1 riga>
- **Impatto**: <N file in M moduli>
- **Confidenza**: 🟢/🟡/🔴

## Contesto
Sintesi dell'intervento (3-5 righe).

## Componenti impattati

| Modulo           | File                    | Tipo modifica | Descrizione                    |
|------------------|-------------------------|---------------|--------------------------------|
| grindfuel-web    | NomeController.java     | MODIFICA      | Aggiungere endpoint X          |
| frontend         | nome.component.ts       | NUOVO         | Componente per visualizzare Z  |

## Dettaglio interventi

### 1. [Modulo] NomeFile — descrizione breve
- **Cosa fare**: descrizione precisa
- **Metodo/punto di intervento**: `nomeMetodo()` o riga/blocco
- **Codice attuale** (se modifica):
```java
// codice esistente oggi
```
- **Codice target**:
```java
// codice risultante dopo l'intervento
```
- **Confidenza intervento**: 🟢/🟡/🔴

## Ordine di implementazione

1 → 2 → 3 (dipendenze)

## DB Migration (se necessaria)

Nome file: `V{NNN}__{description}.sql`
Contenuto SQL proposto.

## ⛔ Negative scope
Cosa NON va toccato.

## Acceptance Criteria
Given-When-Then (almeno 3 happy path, 1 edge case, 1 errore).

## Test
- Scenari da verificare
- Casi limite

## Rischi e note
- Punti di attenzione, edge case
```

---

## 🔶 CHECKPOINT 2 — Validazione Requirement

FERMATI. Presenta:
- Executive summary
- Punti 🟡/🔴 con domanda specifica
- "Vuoi aggiungere o correggere qualcosa?"

Se TUTTI 🟢:
```
Requirement generato con confidenza 🟢.
Path: docs/tasks/{TASK_ID}/requirement.md
Procedo con i casi di test?
```

---

## Fase 4 — Generazione Casi di Test

Genera `docs/tasks/{TASK_ID}/test-cases.md`:
- ID: `TC-{NNN}`
- Precondizioni, passi, dati, risultato atteso, priorità
- Matrice AC → test case

---

## 🔶 CHECKPOINT 3 — Verifica Test

FERMATI. Presenta:
- Conteggio test generati
- Copertura AC

Domanda: "I test sono completi. Procedo con la KB extract?"

---

## Fase 5 — KB Extract e chiusura

1. Valuta knowledge estraibile dal task
2. Se sì → crea/aggiorna file in `kb/` (atomici, con frontmatter)
3. Aggiorna `kb/INDEX.md`
4. Session-state → COMPLETED
