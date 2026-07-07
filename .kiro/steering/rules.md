# Rules — GrindFuel

## Regola fondamentale

**Non implementare mai nulla senza un comando esplicito dell'utente.**
Analisi, domande, spiegazioni, piani: ok. Codice, file, modifiche: solo se esplicitamente richiesto.

## Git

- Branch default: `main`
- Feature branch: `feature/<issue-id>-<breve-descrizione>`
- Hotfix: `hotfix/<issue-id>`
- Commit: Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`)
- Push: chiedi conferma prima di pushare
- Force push: **VIETATO**

## Confidenza

- 🟢 ALTA — evidenze concrete (codice letto, test verde, log verificato)
- 🟡 MEDIA — dedotto da pattern, non verificato
- 🔴 BASSA — ipotesi, nessuna fonte

## Context management

- Non leggere file interi > 200 righe — usa grep/head/tail
- Aggiorna session-state a ogni cambio di fase
- Checkpoint ogni 10 messaggi

## Session state

Per task non-triviali (>5 messaggi), crea e mantieni:
```
docs/tasks/<TASK_ID>/session-state-<AGENT_NAME>.md
```

## KB

- Path KB: `kb/`
- Consultare `kb/INDEX.md` prima di chiedere all'utente
- File atomici (1 concetto = 1 file)
- Frontmatter obbligatorio: `type`, `tags`, `updated`, `related`
