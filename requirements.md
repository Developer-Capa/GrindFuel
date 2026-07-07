# Requirements — GrindFuel

## Visione

App desktop cross-platform per il tracking nutrizionale AI-driven. L'utente descrive in linguaggio naturale cosa ha mangiato, l'AI struttura i dati (alimento, grammi, macro). L'utente può correggere manualmente con feedback real-time. Multi-utente con sync cloud, zero PII.

## Requisiti Funzionali

### F1 — Registrazione pasti via AI
- L'utente scrive in chat testuale (es. "ho mangiato 80g di pasta al pomodoro e un'insalata")
- L'AI (Gemini) interpreta, identifica gli alimenti, stima grammature e calcola macro (kcal, proteine, carboidrati, grassi)
- Conversioni automatiche: cotto/crudo (÷2.5), volumi ("2 bicchieri = 300g"), frazioni ("sugo/3")
- L'utente vede il risultato strutturato e può modificare ogni campo
- Modifica manuale → ricalcolo macro in tempo reale

### F2 — Database alimenti
- Database interno con valori nutrizionali per 100g (fonte: Open Food Facts / USDA)
- L'AI aggiunge automaticamente nuovi alimenti non presenti
- L'utente può aggiungere/modificare alimenti custom

### F3 — Dispensa personale
- Lista alimenti disponibili con quantità e peso per confezione
- Scalamento automatico dopo registrazione pasto
- Regola "infinito" (∞): alimenti con quantità infinita non vengono scalati
- Alert quando un alimento scende sotto soglia

### F4 — Profilo corporeo
- Dati: età, altezza (cm), peso (kg), sesso, livello attività, obiettivo (cut/bulk/mantenimento)
- Target giornaliero calcolato: kcal, proteine, grassi, carboidrati, acqua
- L'utente può impostare target manuali o lasciare il calcolo automatico (formule Harris-Benedict / Mifflin-St Jeor)
- NO nome, cognome, indirizzo, telefono — zero PII

### F5 — Pianificazione pasti AI
- In base a: budget macro rimasto nel giorno + dispensa disponibile + preferenze utente
- L'AI suggerisce cosa mangiare per completare il giorno
- Rispetta le "lessons learned" (preferenze negative, intolleranze, combinazioni scartate)

### F6 — Lesson Learned / Preferenze
- Feedback negativo dell'utente ("non mi piace X", "questo mi gonfia", "preferisco Y con latte") → memorizzato permanentemente
- L'AI non proporrà mai più combinazioni scartate
- L'utente può visualizzare e cancellare le proprie preferenze

### F7 — Dashboard e grafici
- Andamento peso nel tempo
- Aderenza giornaliera ai target macro (barre: proteine, carbo, grassi vs target)
- Trend settimanale/mensile (media kcal, macro split)
- Grafici bilancio idrico
- Aspetto professionale da studio nutrizionistico

### F8 — Account e sync
- Login esclusivo via Google OAuth 2.0
- Dati persistenti nel cloud (cambio dispositivo = stesso storico)
- Nessun dato sensibile: l'account Google serve solo come chiave di identità
- Logout / cancellazione account con eliminazione completa dei dati

### F9 — App desktop cross-platform
- Eseguibile per Windows (.exe), Linux (.AppImage), macOS (.dmg)
- Wrapper Electron (o Tauri) con frontend Angular
- Auto-update integrato
- Offline mode: registrazione pasti offline, sync quando torna la connessione

## Requisiti Non Funzionali

### NF1 — Sicurezza
- OAuth 2.0 + PKCE (flow sicuro per app desktop, no client secret esposto)
- JWT con refresh token (short-lived access token, long-lived refresh)
- HTTPS everywhere (backend esposto solo su TLS)
- Rate limiting sulle API
- Input validation e sanitizzazione (SQL injection, XSS prevention)
- Gemini API key server-side (mai esposta al client)

### NF2 — Privacy
- Zero PII nel database (no nome, cognome, email visibile ad altri utenti)
- L'email Google è usata solo come identificatore interno, non mostrata
- GDPR-friendly: export dati, cancellazione completa su richiesta
- Nessun tracking analytics di terze parti

### NF3 — Performance
- Risposta AI < 3 secondi per parsing pasto
- Dashboard rendering < 1 secondo
- Supporto offline con sync differito

### NF4 — Scalabilità
- Multi-utente (inizialmente decine, scalabile a centinaia)
- Backend stateless (orizzontalmente scalabile)
- Database con schema per tenant isolation via user_id

### NF5 — UX
- Interfaccia pulita, professionale, stile "studio nutrizionistico"
- Zero friction: Google login → subito operativo
- Mobile-responsive (anche se app desktop, potrebbe servire in futuro)
- Dark mode opzionale

## Evoluzione futura (v2+)

- Voice-to-text (input vocale)
- Foto del piatto (riconoscimento visuale via Gemini Vision)
- App mobile nativa (Android/iOS)
- Integrazione smartwatch (peso automatico da bilancia smart)
- Condivisione piano con nutrizionista reale
