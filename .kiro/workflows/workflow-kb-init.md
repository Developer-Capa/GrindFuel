---
name: workflow-kb-init
description: Inizializza o estende la Knowledge Base di GrindFuel.
---

# Workflow: KB Init

Inizializza o estende la Knowledge Base seguendo il pattern **LLM Wiki** (Karpathy).

## Parametri

- `SOURCE_PATH`: path alla cartella con documenti da processare
- `KB_ROOT`: `kb/` (root repo)

## Step 1 — Scansione fonti

Scansiona `$SOURCE_PATH` ricorsivamente. Per ogni file:
1. Identifica formato e dimensione
2. Classifica per area tematica
3. Stima priorità

Stampa report tabellare e chiedi conferma.

## Step 2 — Creazione struttura (se KB nuova)

Se `kb/` è vuota, crea:
```
kb/
├── architecture/     # Decisioni architetturali, schema, API design
├── domain/           # Logica di dominio (nutrizione, calcoli, regole)
├── integrations/     # Integrazioni esterne (Gemini, Google OAuth, etc.)
├── operativo/        # Lessons learned, resolution log, guide operative
├── _meta/            # Changelog, sources processate
├── purpose.md        # Obiettivo e perimetro KB
├── schema.md         # Regole per file KB (tipi, frontmatter)
├── overview.md       # Sommario globale
└── INDEX.md          # Catalogo navigabile
```

## Step 3 — Ingest

Per ogni fonte:

**Analisi**:
- Elenca entità chiave
- Identifica concetti e regole
- Cerca connessioni con file KB esistenti
- Proponi struttura

**Generazione**:
- File .md atomici (1 concetto = 1 file, max 80 righe)
- Frontmatter completo:
```yaml
---
area: <sezione>
type: <technical-spec|architecture|domain|integration|operational|guide|reference>
tags: [tag1, tag2]
updated: YYYY-MM-DD
related: [path/related1.md]
---
```

## Step 4 — INDEX.md e overview.md

- INDEX.md: tabella con tutti i file, area, tags
- overview.md: sommario con conteggi per area, gap noti

## Step 5 — Validazione

```
✓ Frontmatter completo
✓ type valido
✓ related con path esistenti
✓ Nessun file orfano
✓ overview.md aggiornato
```
