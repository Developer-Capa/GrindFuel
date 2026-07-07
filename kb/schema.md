# KB Schema — GrindFuel

## Struttura file

Ogni file KB DEVE avere:

```yaml
---
area: <sezione>/<sotto-area>   # Es: architecture/api, domain/macros
type: <tipo>                    # Uno dei tipi ammessi
tags: [tag1, tag2, tag3]        # Min 1, max 8
updated: YYYY-MM-DD             # Data ultimo aggiornamento
related: [path/to/file.md]      # Link a file correlati (bidirezionali)
---

# Titolo

## Contenuto principale
...

## Vedi anche
- [[path/to/related.md]]
```

## Tipi ammessi

| Tipo | Descrizione |
|------|-------------|
| technical-spec | Specifiche tecniche (API contract, schema DB, protocollo) |
| architecture | Decisioni architetturali, pattern, ADR |
| domain | Regole di dominio (nutrizione, calcoli, conversioni) |
| integration | Integrazioni esterne (Gemini, OAuth, servizi) |
| operational | Procedure operative, lesson learned, troubleshooting |
| guide | How-to per sviluppatori |
| reference | Tabelle, enum, costanti, lookup |

## Regole

1. **Atomicità**: 1 concetto = 1 file (max 80 righe)
2. **Bidirezionalità**: se A→B in `related`, allora B→A deve esistere
3. **No duplicati**: cerca prima se il concetto esiste già
4. **Naming**: `kebab-case.md`, no spazi, no uppercase
5. **Aggiornamento**: cambia `updated:` ad ogni modifica
6. **INDEX.md**: ogni file DEVE essere in INDEX.md

## Cartelle

```
kb/
├── architecture/     # Stack, pattern, decisioni
├── domain/           # Nutrizione, formule, regole
├── integrations/     # Gemini, OAuth, PostgreSQL
├── operativo/        # Lessons learned, resolution log
└── _meta/            # Changelog, sources
```
