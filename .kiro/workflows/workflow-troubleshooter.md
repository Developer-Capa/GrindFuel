---
name: workflow-troubleshooter
description: Troubleshooting strutturato — dalla segnalazione alla diagnosi con evidenze concrete.
---

# Workflow: Troubleshooting

- TASK_ID=<da utente>
- AGENT_NAME=grindfuel-troubleshooter
- Obiettivo: diagnosticare un bug e proporre la fix con evidenze

## Variabili
- Leggi le variabili dal file `.kiro/settings/.env`

> **📋 Progress update**: prima di presentare risultati, aggiorna `docs/tasks/{TASK_ID}/session-state-{AGENT_NAME}.md`.

---

## Gestione ripresa

Prima di iniziare, controlla se esiste `docs/tasks/{TASK_ID}/session-state-grindfuel-troubleshooter.md`:
- **Se esiste e status ≠ COMPLETED**: rileggi e riprendi dall'ultima fase non completata
- **Se non esiste**: procedi dalla Fase 0

---

## Fase 0 — KB Check

1. Consulta `kb/INDEX.md` per file KB rilevanti (keyword dal bug)
2. Consulta `kb/operativo/lessons-index.yaml` per pattern noti
3. Usa le info come contesto per le fasi successive

## Fase 1 — Acquisizione

- Leggi la segnalazione del bug (issue GitHub, messaggio utente, log)
- Crea cartella: `docs/tasks/{TASK_ID}/`
- Identifica: chi, cosa, quando, dove, come riprodurre

## Fase 2 — Ricognizione (solo fatti, no interpretazione)

- Identifica il flusso coinvolto (componente → service → repository/Gemini/DB)
- Apri e leggi il codice dei metodi nel flusso — NON ipotizzare, LEGGI
- Verifica lo stato del dato (DB, log, response) — NON ipotizzare, LEGGI il valore
- Annota ogni fatto come evidenza (fonte + risultato concreto)
- NON trarre conclusioni in questa fase

## Fase 3 — Indagine Profonda

Incrocia le fonti per restringere la causa:

| Fonte           | Come                           | Cosa cercare                              |
|-----------------|--------------------------------|-------------------------------------------|
| Codebase        | `grep`, `glob`, lettura file   | Flusso controller → service → repository  |
| Database        | Query SQL o log                | Stato dati, record anomali                |
| Git history     | `git log`, `git blame`         | Modifiche recenti, commit correlati       |
| Log applicativo | File di log, console output    | Stack trace, errori                       |
| Gemini          | Log request/response AI        | Prompt malformato, risposta inattesa      |

**Pattern "campo errato"**: se il bug riguarda un valore errato:
1. Leggi TUTTE le trasformazioni del campo nel codice
2. Query il valore reale nello store (DB)
3. Confronta: valore sorgente → trasformazioni → store → response API
4. Identifica dove diverge

## Fase 4 — Diagnosi (solo quando i fatti convergono)

- La causa DEVE emergere dai fatti — non è un'ipotesi
- Indica: file esatto, riga esatta, condizione esatta
- Richiede **almeno 2 evidenze indipendenti** che puntano alla stessa causa
- Se i fatti non convergono → torna a Fase 3 con focus più stretto
- Se non convergi → confidenza 🔴, elenca fatti e cause possibili

## Fase 5 — Soluzione proposta

- Fix con file, riga, cosa cambiare e perché
- Snippet codice attuale + codice target
- Moduli coinvolti e impatto
- Test da scrivere per verificare la fix

---

## 🔶 CHECKPOINT — Validazione Diagnosi

FERMATI. Presenta:
- Causa identificata con evidenze concrete
- Confidenza (🟢/🟡/🔴)
- Fix proposta con file e righe
- Domande aperte

Domanda: "La diagnosi è corretta? Procedo con il report?"

**Se l'utente chiede approfondimenti**:
1. Torna a Fase 3 con focus su quanto richiesto
2. Ripeti fino a validazione
3. **Max 3 iterazioni** — se non converge, presenta ipotesi residue

---

## Fase 6 — Report

Scrivi `docs/tasks/{TASK_ID}/troubleshooting-report.md`:

```markdown
# Troubleshooting — {TASK_ID}

## Problema
<descrizione>

## Evidenze raccolte
| # | Fonte | Evidenza | Rilevanza |
|---|-------|----------|-----------|

## Causa root
<spiegazione con riferimento a file:riga>

## Fix proposta
<snippet before/after>

## Impatto
<gravità, perimetro>

## Test di verifica
<come verificare che la fix funziona>

## Rischio regressione
<cosa potrebbe rompersi>
```

## Fase 7 — KB Extract

1. Valuta se il bug rivela un pattern riusabile
2. Se sì → aggiungi a `kb/operativo/lessons-index.yaml`
3. Aggiorna `kb/INDEX.md` se nuovi file KB creati
4. Session-state → COMPLETED
