# Comando: dev-checklist

Checklist pre-implementazione. Esegui PRIMA di scrivere codice.

## Verifica

- [ ] Branch creato da `main` aggiornato (`git pull origin main`)
- [ ] Requirement/analisi letto e compreso
- [ ] Modulo corretto identificato
- [ ] Test esistenti verificati (nessun test rotto PRIMA della modifica)
- [ ] KB consultata per pattern noti correlati
- [ ] Lessons learned controllate per il modulo impattato

## Se backend

```bash
cd backend && mvn test -B -pl <modulo>
```

## Se frontend

```bash
cd frontend && ng test --watch=false --browsers=ChromeHeadless
```

## Output

Stampa la checklist con esito per ogni punto. Se qualcosa fallisce → FERMATI e segnala.
