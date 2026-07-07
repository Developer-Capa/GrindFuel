# Process — GrindFuel

## Knowledge Base

Pattern: **LLM Wiki** (Karpathy). La KB è una wiki persistente con grafo navigabile.

Per ogni domanda di dominio, consulta in ordine:
1. `kb/purpose.md` — obiettivo e perimetro
2. `kb/overview.md` — sommario globale
3. `kb/INDEX.md` — catalogo navigabile per keyword/tag
4. File KB trovato → segui `related: []` nel frontmatter (max 2 hop)
5. Codice sorgente nel workspace

Solo dopo aver consultato tutte le fonti applicabili → chiedi all'umano.

## Session state

Per task non-triviali (>5 messaggi), crea e mantieni il session-state.

**Path**:
```
docs/tasks/<TASK_ID>/session-state-<AGENT_NAME>.md
```

**Trigger**: se in questo turno hai modificato file, preso decisioni o completato uno step → aggiorna il session-state PRIMA di rispondere.

## Lessons Learned

Quando l'utente corregge un comportamento/output:
1. Applica la correzione
2. Valuta se rivela un pattern riusabile
3. Se sì → proponi la LL (con evidenza). Solo dopo conferma esplicita, persisti in `kb/operativo/lessons-index.yaml`

## Grounding

- Cita sempre la fonte quando rispondi a domande di dominio
- Se la KB non ha l'informazione, dillo esplicitamente
- Non mescolare knowledge KB con conoscenza generica senza segnalarlo
- Se deduci qualcosa non documentato, dichiara confidenza 🟡 o 🔴

## KB Extract (fine task)

Dopo ogni task completato, valuta se c'è knowledge estraibile:
- Nuovi pattern tecnici scoperti
- Decisioni architetturali prese
- Bug risolti con root cause non ovvia
- Configurazioni non documentate

Se sì → aggiorna KB con file atomici, aggiorna INDEX.md.
