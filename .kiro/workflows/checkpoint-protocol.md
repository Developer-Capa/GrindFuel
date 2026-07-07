# Checkpoint Protocol — GrindFuel

Protocollo obbligatorio per ogni checkpoint (🔶) in tutti i workflow.

## Sequenza

Ad ogni checkpoint, PRIMA di presentare all'utente:

1. **Aggiorna session-state** con:
   - Fase/step completato
   - Decisioni prese
   - File modificati/analizzati
   - Stato corrente e prossimo step
2. **Poi** presenta il checkpoint all'utente

## File di tracking

```
docs/tasks/{TASK_ID}/session-state-{AGENT_NAME}.md
```

## Regole

- Se il file non esiste al primo checkpoint → crealo con: obiettivo, checklist fasi, stato corrente
- Se esiste → aggiorna solo sezioni rilevanti
- Non mescolare tracking e deliverable

## Ripristino sessione

All'avvio su un task esistente:
1. Cerca `session-state-{AGENT_NAME}.md`
2. Se esiste e status ≠ COMPLETED → rileggi interamente
3. Riprendi dall'ultimo step non completato
4. Non ripetere step già completati
5. Se BLOCKED → presenta blocco all'utente
