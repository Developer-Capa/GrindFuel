# FASE-2-AI-INTEGRATION — Integrazione Gemini AI

## Executive Summary
- **Feature**: Parsing pasti in linguaggio naturale e suggerimenti AI basati su budget/dispensa/preferenze
- **Soluzione**: Client Gemini API (gemini-2.0-flash), prompt templates strutturati, orchestrazione con food DB
- **Impatto**: ~12 file nel modulo grindfuel-ai + 2 endpoint in web
- **Confidenza**: 🟢

## Contesto

Il cuore differenziante di GrindFuel: l'utente scrive "ho mangiato 80g di pasta al pomodoro e un'insalata" e l'AI struttura i dati. L'AI usa il food DB (Fase 1B) per arricchire i risultati con macros precisi. Inoltre, suggerisce pasti basandosi su budget macro rimasto, dispensa e preferenze.

---

## Client Gemini

### Modulo: grindfuel-ai

| File | Classe | Responsabilità |
|------|--------|----------------|
| GeminiClient.java | @Component | HTTP client per Gemini API (WebClient) |
| GeminiConfig.java | @Configuration | Config properties per Gemini |
| GeminiRequest.java | Record | Request body per Gemini API |
| GeminiResponse.java | Record | Response body parsing |
| MealParsingService.java | @Service | Orchestrazione parsing NL → structured |
| MealSuggestionService.java | @Service | Orchestrazione suggerimenti |
| PromptBuilder.java | Utility | Costruzione prompt con contesto |
| AiRetryHandler.java | @Component | Retry logic + fallback su errori |

### API Gemini

- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`
- **Auth**: API key via header o query param
- **Model**: `gemini-2.0-flash` (costo/qualità ottimale)
- **Response format**: JSON mode (`response_mime_type: application/json`)

---

## Prompt Template — Parsing Pasti (T2.2)

```
Sei un nutrizionista esperto italiano. L'utente descrive cosa ha mangiato in linguaggio naturale.

REGOLE:
1. Estrai ogni alimento separatamente
2. Stima i grammi se non specificati (usa porzioni standard italiane)
3. Conversioni: cotto→crudo (pasta ×2.5, riso ×3, carne ×1.3), "un bicchiere" = 200ml, "una fetta" = 30g pane
4. Se l'alimento è composto (es. "pasta al pomodoro"), separa: pasta + sugo di pomodoro
5. Segnala "estimated: true" se hai dovuto stimare i grammi

CONTESTO DISPENSA (alimenti disponibili dall'utente):
{pantry_summary}

INPUT UTENTE: "{user_input}"

RISPONDI ESCLUSIVAMENTE con un JSON array:
[
  {
    "food_name": "string",
    "grams": number,
    "estimated": boolean,
    "notes": "string (opzionale, es. conversione applicata)"
  }
]
```

---

## Prompt Template — Suggerimenti Pasti (T2.4)

```
Sei un nutrizionista esperto italiano. Devi suggerire un pasto.

BUDGET MACRO RIMASTO OGGI:
- Kcal: {remaining_kcal}
- Proteine: {remaining_protein_g}g
- Carboidrati: {remaining_carbs_g}g
- Grassi: {remaining_fat_g}g

DISPENSA DISPONIBILE:
{pantry_items}

PREFERENZE UTENTE (NON proporre questi alimenti/combinazioni):
{preferences}

PASTO DA SUGGERIRE: {meal_type}

REGOLE:
1. Suggerisci 2-3 opzioni concrete con grammature esatte
2. Ogni opzione deve rientrare nel budget macro
3. Usa SOLO alimenti dalla dispensa se possibile
4. Se la dispensa non basta, puoi suggerire alimenti esterni segnalando "needs_purchase: true"
5. Rispetta TUTTE le preferenze negative

RISPONDI con JSON:
{
  "suggestions": [
    {
      "name": "string (nome del piatto)",
      "items": [
        {"food_name": "string", "grams": number, "from_pantry": boolean}
      ],
      "total_kcal": number,
      "total_protein_g": number,
      "total_carbs_g": number,
      "total_fat_g": number,
      "needs_purchase": boolean
    }
  ]
}
```

---

## Endpoint REST

### POST /api/meals/parse (T2.3)

**Request**:
```json
{
  "text": "ho mangiato 80g di pasta al pomodoro e un'insalata"
}
```

**Orchestrazione**:
1. Chiama Gemini con prompt di parsing + contesto dispensa utente
2. Per ogni alimento nel risultato AI → cerca nel food DB (waterfall Fase 1B)
3. Se trovato → usa macros dal DB (precisi)
4. Se non trovato → chiede a Gemini di stimare macros (flag ai_parsed=true)
5. Ritorna lista strutturata con macros calcolati

**Response**:
```json
{
  "parsed_items": [
    {
      "food_name": "Pasta di semola",
      "grams": 80,
      "estimated": false,
      "food_id": "uuid-if-found",
      "kcal": 284.0,
      "protein_g": 10.4,
      "carbs_g": 57.6,
      "fat_g": 1.4,
      "source": "usda",
      "notes": null
    },
    {
      "food_name": "Sugo di pomodoro",
      "grams": 100,
      "estimated": true,
      "food_id": null,
      "kcal": 30.0,
      "protein_g": 1.2,
      "carbs_g": 5.5,
      "fat_g": 0.5,
      "source": "ai",
      "notes": "porzione standard stimata"
    }
  ],
  "total_kcal": 314.0,
  "total_protein_g": 11.6,
  "total_carbs_g": 63.1,
  "total_fat_g": 1.9
}
```

### POST /api/meals/suggest (T2.5)

**Request**:
```json
{
  "meal_type": "dinner",
  "date": "2026-07-07"
}
```

**Response**: JSON con suggerimenti come da template sopra.

---

## Gestione errori (T2.6)

| Errore | Strategia |
|--------|-----------|
| Timeout Gemini (>10s) | Retry 1x, poi 503 "AI temporarily unavailable" |
| Risposta non-JSON | Retry 1x con prompt più restrittivo, poi errore |
| Rate limit (429) | Backoff esponenziale (1s, 2s, 4s), max 3 tentativi |
| API key invalida | 500 + log alert |
| Risposta con campi mancanti | Default values + flag estimated=true |

---

## Configurazione

```yaml
grindfuel:
  ai:
    gemini:
      api-key: ${GEMINI_API_KEY}
      model: gemini-2.0-flash
      base-url: https://generativelanguage.googleapis.com/v1beta
      timeout-ms: 10000
      max-retries: 2
      temperature: 0.3
      max-tokens: 2048
```

---

## Ordine di implementazione

```
T2.1 (Client Gemini) → T2.2 (Prompt parsing) → T2.3 (Endpoint parse) →
T2.4 (Prompt suggest) → T2.5 (Endpoint suggest) → T2.6 (Error handling) → T2.7 (Test)
```

## ⛔ Negative scope

- NON implementare voice-to-text (futuro v2)
- NON implementare riconoscimento foto (futuro v2)
- NON implementare fine-tuning del modello
- NON esporre API key Gemini al client

## Acceptance Criteria

1. **AC1**: POST /api/meals/parse con testo → risposta JSON strutturata con macros
2. **AC2**: Alimento trovato nel food DB → macros dal DB (non stimati da AI)
3. **AC3**: Alimento non trovato → macros stimati con flag source="ai"
4. **AC4**: POST /api/meals/suggest → 2-3 opzioni che rispettano budget macro
5. **AC5**: Suggerimenti rispettano preferenze negative (non propongono alimenti scartati)
6. **AC6**: Timeout Gemini → retry 1x → se ancora timeout → 503 con messaggio chiaro
7. **AC7**: Risposta Gemini malformata → retry con prompt più restrittivo → se ancora errore → 502

## Rischi

1. **Gemini API key**: serve progetto GCP con Generative AI API abilitata — costo ~$0 per volumi bassi
2. **Qualità parsing**: Gemini potrebbe sbagliare porzioni — l'utente corregge manualmente (design voluto)
3. **Latenza**: parsing tipico 1-3s — accettabile, mostrare loading spinner
4. **Costo API**: gemini-2.0-flash è economicissimo (~$0.001/1K tokens) — non un problema
5. **JSON mode**: potrebbe non essere supportato su tutti i modelli — fallback su regex parsing del testo
