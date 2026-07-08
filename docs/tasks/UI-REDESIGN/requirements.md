# Requirements — UI Redesign Dark Theme

**Riferimento mockup**: `frontend/mockUp/example styele.png`

---

## 1. Theme Globale

### 1.1 Palette colori
- **Background primario**: `#1a1a2e` (blu-nero profondo)
- **Background card/surface**: `#16213e` o `#1f1f3a` (grigio-blu scuro)
- **Background sidebar**: `#0f0f1a` (nero profondo)
- **Testo primario**: `#ffffff`
- **Testo secondario**: `#a0a0b0`
- **Accent primario (kcal/fuoco)**: `#FF9800` (arancione)
- **Accent secondario (proteine/successo)**: `#4CAF50` (verde)
- **Accent carboidrati**: `#FF9800` (arancione)
- **Accent grassi**: `#F44336` o `#FF5722` (rosso/arancione scuro)
- **Bordi/divisori**: `rgba(255,255,255,0.08)`
- **Hover/active**: `rgba(255,255,255,0.05)`

### 1.2 Typography
- Font primario: `'Inter', 'Segoe UI', sans-serif` (o sistema)
- Titoli: weight 600-700, dimensioni generose
- Body: weight 400, 0.9em
- Numeri/valori: weight 600, monospace-like per allineamento

### 1.3 Card
- Border-radius: `12-16px`
- Nessun bordo visibile, solo ombra leggera o differenza di background
- Padding interno: `20-24px`
- Spacing tra card: `16px`

### 1.4 Input
- Background: `rgba(255,255,255,0.05)`
- Bordo: `rgba(255,255,255,0.1)`, focus → accent color
- Testo: bianco
- Placeholder: `#666`

---

## 2. Sidebar

### 2.1 Layout
- Larghezza: `220-240px`
- Background: scuro (più scuro del body)
- Brand in alto: icona 🔥 + "GrindFuel", font weight 700, colore arancione
- Menu items verticali con icona + label

### 2.2 Menu items
- Stato default: icona + testo bianchi/grigi
- Stato hover: background leggermente più chiaro, testo bianco
- Stato active: background accent (arancione/verde) con opacità bassa, testo accent, bordo sinistro colorato
- Icone: Material Icons, 20-24px

### 2.3 Responsive
- Su mobile: sidebar collassabile (hamburger menu come ora)

---

## 3. Toolbar

### 3.1 Layout
- Background: stesso del sidebar o body (non il classico primary blu Material)
- Altezza: `56-64px`
- Logo a sinistra, azioni (logout) a destra
- Niente bordo inferiore pesante, solo separazione leggera

---

## 4. Dashboard

### 4.1 Input AI (prominente)
- Input grande in alto, full-width nella content area
- Icona ✨ (stellina AI) a sinistra
- Placeholder: "Descrivi cosa hai mangiato o vorresti mangiare..."
- Background: surface color, bordo arrotondato grande

### 4.2 Card Macro (4 card in riga)
- Ogni macro (Calorie, Proteine, Carboidrati, Grassi) in una card separata
- **Grafico a ciambella** (donut) con:
  - Percentuale completamento al centro (testo grande)
  - Colore: rispettivo della macro
  - Sotto: `consumato` / `target` in numeri
- Layout: grid 4 colonne (responsive → 2 colonne su tablet, 1 su mobile)

### 4.3 Pasti del Giorno
- Titolo "Pasti del Giorno" con bottone "Genera Pasto AI" a destra
- Card orizzontali per ogni cibo registrato oggi
- Ogni card mostra: icona cibo, nome, grammi, kcal, macro mini
- Stile: card grigio scuro con bordo arrotondato

### 4.4 Sidebar destra (opzionale, desktop only)
- "L'AI sta analizzando..." — feedback Gemini in tempo reale (skeleton loader)
- "Andamento Peso" — mini grafico lineare
- "Bilancio Idrico" — mini grafico area

---

## 5. Diario

### 5.1 Tabella pasti
- Background righe alternate: leggera variazione di luminosità
- Header tabella: testo uppercase piccolo, grigio
- Hover riga: highlight leggero
- Editing inline: input con sfondo leggermente diverso (non bianco puro)
- Badge ✏️: centrato verticalmente con il testo

### 5.2 Sezione aggiunta manuale
- Stile card scura
- Input ricerca con dropdown scuro
- Preview macro in tempo reale

---

## 6. Database Cibi

### 6.1 Tabella
- Stessa stilizzazione della tabella diario
- Badge ✏️ e 🌐 centrati
- Azioni con icone piccole

### 6.2 Form creazione
- Card scura con form fields in riga
- Stile coerente con il theme globale

---

## 7. Altre pagine (Dispensa, Profilo, Preferenze, Stats)

- Adattamento automatico tramite theme globale
- Card scure, input scuri, testi bianchi
- Grafici (Stats) con colori coerenti alla palette

---

## 8. Specifiche tecniche

### 8.1 Implementazione
- Angular Material custom theme (dark) via `@use '@angular/material' as mat`
- Variabili CSS custom in `:root` per riutilizzo
- `styles.scss` globale per override Material
- Nessuna libreria aggiuntiva per i grafici donut (usare `ng2-charts` già presente o CSS puro)

### 8.2 File coinvolti
- `frontend/src/styles.scss` — theme globale
- `frontend/src/app/app.component.ts` — sidebar/toolbar
- `frontend/src/app/features/dashboard/dashboard.component.ts` — redesign completo
- `frontend/src/app/features/diary/diary.component.ts` — adattamento dark
- `frontend/src/app/features/food-database/food-database.component.ts` — adattamento dark
- Tutti gli altri componenti: cascata dal theme globale

### 8.3 Vincoli
- Mantenere tutta la funzionalità esistente
- Responsive: mobile-first, breakpoint 768px e 1200px
- Performance: nessun JS aggiuntivo pesante, preferire CSS
- Accessibilità: contrasto WCAG AA minimo (4.5:1 testo normale)

---

## 9. Priorità implementazione

| Step | Scope | Impatto |
|------|-------|---------|
| 1 | Theme globale (variabili + Material dark) | Alto — tutto cambia |
| 2 | Sidebar + Toolbar | Alto — prima impressione |
| 3 | Dashboard (donut charts + card) | Alto — pagina principale |
| 4 | Diario (tabella dark) | Medio |
| 5 | Database Cibi | Medio |
| 6 | Altre pagine | Basso (cascata) |
| 7 | Sidebar destra dashboard (AI feedback, grafici) | Basso — enhancement |
