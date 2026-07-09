---
name: workflow-log-analyzer
description: Analisi automatica log — scansione, filtraggio, diagnosi, report.
---

# Workflow: Log Analyzer

- AGENT_NAME=grindfuel-log-analyzer
- Obiettivo: analizzare tutti i log nuovi/modificati e produrre report errori

## Variabili
- Leggi le variabili dal file `.kiro/settings/.env`

> **VINCOLO AUTONOMIA**: questo workflow è completamente autonomo. L'agente NON chiede conferma tra step — esegue tutto e presenta il risultato finale. Si ferma SOLO se non ci sono log da analizzare.

---

## Fase 0 — Setup struttura

1. Verifica che esistano le cartelle necessarie:
   - `logs/errors/` → se non esiste, creala
   - `logs/resolved/` → se non esiste, creala
2. Verifica che esista `logs/.analyzed-manifest.json`:
   - Se non esiste → crealo con struttura base: `{"version": 1, "last_run": null, "files": {}, "reports_generated": []}`

---

## Fase 1 — Scansione file log

1. Scansiona `logs/backend/` e `logs/frontend/` per file di log (*.log, *.txt, *.json)
2. Per ogni file trovato, rileva:
   - Path relativo (es. `backend/app.log`)
   - Dimensione in bytes (`wc -c` o `stat`)
   - Data ultima modifica (`stat`)
3. Stampa la lista dei file trovati (per debug)

---

## Fase 2 — Filtraggio (anti-duplicazione)

1. Leggi `logs/.analyzed-manifest.json`
2. Per ogni file trovato in Fase 1:

| Condizione | Azione |
|------------|--------|
| File non nel manifest | Analizza TUTTO (dalla riga 1) |
| File nel manifest, `last_modified` o dimensione cambiata | Analizza SOLO dalla riga `last_line_analyzed + 1` in poi |
| File nel manifest, nessuna modifica | SKIP |

3. Se TUTTI i file sono SKIP → stampa "✅ Nessun log nuovo da analizzare" e STOP.
4. Altrimenti prepara la lista dei segmenti da analizzare.

---

## Fase 3 — Analisi contenuto

Per ogni segmento da analizzare:

1. Leggi il contenuto (intero file o dalla riga di partenza)
2. Cerca pattern di errore:
   - `Exception`, `Error`, `FATAL`, `CRITICAL`
   - Stack trace Java (linee che iniziano con `at `, `Caused by:`)
   - Errori HTTP 5xx in log
   - `[ERROR]`, `[FATAL]`, `[WARN]` con messaggi critici
   - Frontend: `Uncaught`, `TypeError`, `ReferenceError`, `ChunkLoadError`
3. Raggruppa errori correlati (stesso stack trace = 1 errore, non N)
4. Conta occorrenze per errore (per determinare severity)

**Criteri di segnalazione**:
- ✅ Eccezione con stack trace → REPORTA
- ✅ Errore ripetuto 3+ volte → REPORTA
- ✅ Errore in auth/persistence/AI → REPORTA sempre
- ❌ Log INFO/DEBUG → IGNORA
- ❌ Warning singolo non critico → IGNORA
- ❌ Errore connessione transitorio (1 volta) → IGNORA

---

## Fase 4 — Diagnosi (delega troubleshooter)

Per ogni errore significativo identificato:

1. Prepara briefing per il troubleshooter:
   ```
   FILE: logs/{path}
   RIGA: {numero}
   STACK TRACE: {contenuto}
   CONTESTO: {righe precedenti che danno contesto}
   OCCORRENZE: {N volte in periodo X}
   ```

2. Invoca il troubleshooter (sub-agent) con il briefing
3. Raccogli: diagnosi, causa root proposta, fix suggerita
4. Se troubleshooter non disponibile → scrivi "Diagnosi pendente" nel report

---

## Fase 5 — Generazione report

Per ogni errore diagnosticato:

1. Determina il prossimo numero sequenziale:
   - Cerca file esistenti in `logs/errors/ERR-{YYYY-MM-DD}-*.md`
   - Incrementa il contatore
2. Genera il report in `logs/errors/ERR-{YYYY-MM-DD}-{NNN}.md` secondo il formato in agent.md
3. Aggiungi il path del report a `reports_generated` nel manifest

---

## Fase 6 — Aggiornamento manifest

Aggiorna `logs/.analyzed-manifest.json`:

1. Per ogni file analizzato, aggiorna/crea la entry con:
   - `last_size_bytes`: dimensione attuale
   - `last_modified`: data modifica attuale
   - `last_line_analyzed`: ultima riga letta
   - `sha256_at_analysis`: hash SHA256 del file (per detect rotazione)
2. Aggiorna `last_run` con timestamp corrente
3. Aggiungi i report generati a `reports_generated`

---

## Fase 7 — Riepilogo finale

Stampa riepilogo:

```
═══════════════════════════════════════════
  LOG ANALYSIS COMPLETE
═══════════════════════════════════════════
  📅 Run: {timestamp}
  📁 File analizzati: {N}
  ⏭️  File skippati (già analizzati): {N}
  🚨 Errori trovati: {N}
  📝 Report generati: {lista path}
  ✅ Manifest aggiornato
═══════════════════════════════════════════
```

Se 0 errori trovati:
```
✅ Nessun errore significativo nei log nuovi.
```
