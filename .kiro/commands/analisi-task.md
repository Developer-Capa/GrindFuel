# Comando: analisi-task

Analizza un task e produce `analisi.md` con root cause e piano di intervento.

## Quando usare

- Quando il developer non ha un requirement.md pre-esistente
- Per analisi rapide di bug o feature semplici

## Procedura

1. Leggi la descrizione del task (issue, messaggio utente)

2. Identifica:
   - Modulo coinvolto (backend/frontend/AI/DB)
   - Entry point nel codice
   - Flusso completo (controller → service → repo)

3. Naviga il codice:
   - `grep` per keyword dalla descrizione
   - Leggi i file trovati
   - Traccia il flusso end-to-end

4. Genera `docs/tasks/{TASK_ID}/analisi.md`:

```markdown
# Analisi — {TASK_ID}

## Problema
<descrizione concisa>

## Root cause (se bug)
<file:riga, condizione>

## Flusso impattato
<entry point → ... → output>

## Interventi necessari

| # | File | Tipo | Descrizione |
|---|------|------|-------------|

## Piano di implementazione
1. ...
2. ...

## Confidenza: 🟢/🟡/🔴
<motivazione>
```

## Output

- `docs/tasks/{TASK_ID}/analisi.md`
