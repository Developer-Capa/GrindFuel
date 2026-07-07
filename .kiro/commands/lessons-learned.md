# Comando: lessons-learned

Gestisci le lessons learned del progetto.

## Azioni

### Aggiungi (dopo conferma utente)

Aggiungi una entry a `kb/operativo/lessons-index.yaml`:

```yaml
- id: "<ID-UNIVOCO>"
  text: "<descrizione del pattern>"
  category: tactical | systematic
  evidence: "<file:riga o citazione utente>"
  affected_modules: [modulo1, modulo2]
  keywords: [keyword1, keyword2]
  created: "YYYY-MM-DD"
  occurrences: 1
```

### Lista

Stampa tutte le LL con filtro opzionale per modulo o keyword.

### Rimuovi

Rimuovi una entry per ID (solo dopo conferma utente).

## Regole

- Mai aggiungere senza evidenza concreta
- Mai aggiungere senza conferma esplicita dell'utente
- Se contraddice una LL esistente → segnala la contraddizione
