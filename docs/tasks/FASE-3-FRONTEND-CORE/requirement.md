# FASE-3-FRONTEND-CORE — Frontend Core

## Executive Summary
- **Feature**: UI completa Angular 18 con auth, dashboard, diario AI, dispensa, profilo, preferenze, statistiche
- **Soluzione**: Angular Material + standalone components, HTTP interceptor JWT, routing feature-based
- **Impatto**: ~50 file in frontend/src/app/
- **Confidenza**: 🟢

## Contesto

Dopo backend + AI, il frontend implementa l'interfaccia utente. Design "studio nutrizionistico professionale". L'app deve funzionare su Web, Desktop (Electron) e Mobile (Capacitor) con la stessa codebase. UI responsive, dark mode, zero friction.

---

## T3.1 — Angular Material + Tema

- Installare `@angular/material` (già in package.json)
- Creare tema custom SCSS con palette professionale (verde/grigio)
- Configurare dark mode toggle (prefers-color-scheme + manual switch)
- Typography: Inter o Roboto
- Componenti base: toolbar, sidenav, cards, buttons, inputs

---

## T3.2 — Core Module (Auth)

| File | Tipo | Responsabilità |
|------|------|----------------|
| auth.service.ts | Service | Login Google, store JWT, refresh token, logout |
| token-storage.service.ts | Service | Salvataggio/recupero token (localStorage o SecureStorage) |
| auth.interceptor.ts | HttpInterceptor | Aggiunge Bearer token a ogni request, gestisce 401 → refresh |
| auth.guard.ts | CanActivate | Protegge rotte che richiedono login |
| api.service.ts | Service | Base HTTP service con base URL configurabile |

### Flusso auth

```
1. Utente clicca "Login con Google"
2. Apre browser/in-app browser → Google OAuth consent
3. Redirect con code → intercettato da Electron/Capacitor
4. Invia code al backend POST /api/auth/google
5. Riceve accessToken + refreshToken
6. Salva in storage, redirect a dashboard
7. Interceptor aggiunge Bearer ad ogni request
8. Su 401 → tenta refresh → se fallisce → logout
```

---

## T3.3 — Login Page

- Componente standalone con Google login button
- Supporto Electron (deep link localhost)
- Supporto Capacitor (in-app browser con custom URL scheme)
- Design minimal: logo + "Accedi con Google" centrato

---

## T3.4 — Dashboard

| Componente | Descrizione |
|-----------|-------------|
| dashboard.component.ts | Container principale |
| macro-progress.component.ts | 4 progress bar (kcal, protein, carbs, fat) con % vs target |
| meal-summary.component.ts | Lista pasti del giorno raggruppati per tipo |
| quick-add.component.ts | Input rapido per aggiungere pasto inline |

**Dati da API**:
- GET /api/meals?date=today → pasti registrati
- GET /api/meals/budget?date=today → budget residuo
- GET /api/profile → target giornalieri

---

## T3.5 + T3.6 — Diary (Chat AI + Modifica manuale)

| Componente | Descrizione |
|-----------|-------------|
| diary.component.ts | Container con chat + lista pasti |
| ai-chat-input.component.ts | Input testuale stile chat → POST /api/meals/parse |
| parsed-result.component.ts | Mostra risultato AI con edit inline |
| meal-card.component.ts | Card singolo pasto con dettaglio macros |
| meal-edit-dialog.component.ts | Dialog per modifica manuale (grammi → ricalcolo real-time) |

**Flusso utente**:
1. Scrive nel campo chat: "80g pasta al pomodoro"
2. Loading spinner (1-3s)
3. AI ritorna risultato strutturato → mostra in cards editabili
4. Utente può modificare grammi → macros si ricalcolano **in real-time** (formula: macros = food_per_100g × grams / 100)
5. Conferma → POST /api/meals (salva definitivo)

---

## T3.7 — Pantry

| Componente | Descrizione |
|-----------|-------------|
| pantry.component.ts | Lista alimenti in dispensa |
| pantry-item.component.ts | Card alimento con quantità, peso, badge "∞" |
| add-pantry-dialog.component.ts | Dialog per aggiungere (ricerca alimento + quantità) |
| pantry-alert.component.ts | Badge/indicatore "scorta bassa" |

**Features**:
- Visualizzazione quantità con progress bar se ha low_threshold
- Badge "∞" per alimenti infiniti
- Ricerca alimento (usa food search endpoint)
- Modifica quantità inline

---

## T3.8 — Profile

| Componente | Descrizione |
|-----------|-------------|
| profile.component.ts | Form dati corporei |
| target-calculator.component.ts | Calcolo automatico target (Harris-Benedict/Mifflin-St Jeor) |

**Form fields**: età, altezza, peso, sesso, attività, obiettivo
**Target**: auto-calcolato o override manuale
**Formula Mifflin-St Jeor** (implementata client-side per preview):
- Maschio: BMR = 10×peso + 6.25×altezza - 5×età + 5
- Femmina: BMR = 10×peso + 6.25×altezza - 5×età - 161
- TDEE = BMR × fattore attività
- Fattori: sedentary=1.2, light=1.375, moderate=1.55, active=1.725, very_active=1.9

---

## T3.9 — Preferences

| Componente | Descrizione |
|-----------|-------------|
| preferences.component.ts | Lista preferenze + form aggiunta |
| preference-chip.component.ts | Chip con categoria (colore) + delete |

**Categorie** con colori: dislike (rosso), intolerance (arancione), preference (verde), combination (blu)

---

## T3.10 — Stats

| Componente | Descrizione |
|-----------|-------------|
| stats.component.ts | Container con grafici |
| weight-chart.component.ts | Line chart peso nel tempo (Chart.js) |
| macro-chart.component.ts | Bar chart macro giornaliere vs target (stacked) |
| adherence-card.component.ts | % aderenza settimanale/mensile |

**Libreria**: ng2-charts (wrapper Chart.js per Angular)

---

## T3.11 — Barcode Scanner (Mobile)

| Componente | Descrizione |
|-----------|-------------|
| barcode-scanner.component.ts | Attiva camera via Capacitor → scansiona EAN |

**Plugin Capacitor**: `@capacitor-mlkit/barcode-scanning` o `@capawesome/capacitor-barcode-scanner`
- Solo su mobile (nascosto su web/desktop)
- Dopo scan → GET /api/foods/barcode/{ean} → mostra risultato

---

## Routing

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'diary', component: DiaryComponent, canActivate: [authGuard] },
  { path: 'pantry', component: PantryComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'preferences', component: PreferencesComponent, canActivate: [authGuard] },
  { path: 'stats', component: StatsComponent, canActivate: [authGuard] },
];
```

---

## Ordine di implementazione

```
T3.1 (tema) → T3.2 (auth core) → T3.3 (login) → T3.4 (dashboard) →
T3.5+T3.6 (diary) → T3.7 (pantry) → T3.8 (profile) → T3.9 (preferences) →
T3.10 (stats) → T3.11 (barcode)
```

## ⛔ Negative scope

- NON implementare offline mode (è Fase 5)
- NON implementare auto-updater Electron (è Fase 4)
- NON implementare notifiche push
- NON implementare multi-lingua (solo italiano per v1)

## Acceptance Criteria

1. **AC1**: Login Google → redirect a dashboard con dati utente
2. **AC2**: Dashboard mostra macro progress bars aggiornate in real-time
3. **AC3**: Diary: input testo → parsing AI → cards editabili → salvataggio
4. **AC4**: Modifica grammi in diary → macros ricalcolate istantaneamente (client-side)
5. **AC5**: Pantry: CRUD completo con badge ∞ e alert scorta bassa
6. **AC6**: Profile: form salva dati + target auto-calcolato
7. **AC7**: Stats: grafici peso e macro rendering < 1 secondo
8. **AC8**: App responsive: funziona su 360px (mobile) fino a 1920px (desktop)
9. **AC9**: Dark mode toggle funzionante
10. **AC10**: Barcode scan su mobile → risultato alimento

## Rischi

1. **OAuth flow cross-platform**: Electron usa deep link, Capacitor usa in-app browser — testare entrambi
2. **Chart.js bundle size**: ~60KB gzipped — accettabile
3. **Barcode scanner plugin**: dipende dal plugin Capacitor scelto — verificare compatibilità Angular 18
4. **Real-time recalc**: deve essere istantaneo (< 16ms) — logica pura senza HTTP call
