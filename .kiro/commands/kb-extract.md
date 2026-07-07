# Comando: kb-extract

Estrai knowledge dal task corrente e aggiorna la KB.

## Quando usare

- Fine di ogni task completato (dopo implementazione o troubleshooting)
- Dopo sessioni di analisi che hanno prodotto nuova conoscenza

## Procedura

1. Leggi i file del task in `docs/tasks/{TASK_ID}/`:
   - `requirement.md`, `analisi.md`, `troubleshooting-report.md`, `implementation-summary.md`

2. Identifica knowledge estraibile:
   - Pattern tecnici nuovi (workaround, configurazioni, integrazioni)
   - Decisioni architetturali
   - Bug con root cause non ovvia
   - Regole di dominio scoperte
   - Lesson learned

3. Per ogni knowledge item:
   - Classifica: area, tipo, tags
   - Crea file in `kb/<area>/<nome>.md` (atomico, max 80 righe, frontmatter completo)
   - Aggiorna `related:` bidirezionali nei file correlati
   - Aggiorna `kb/INDEX.md`

4. Se è una lesson learned → aggiungi a `kb/operativo/lessons-index.yaml`

5. Aggiorna `kb/overview.md` con conteggi aggiornati

## Output

- File KB creati/aggiornati
- INDEX.md aggiornato
- Messaggio di conferma con conteggi
