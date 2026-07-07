# FASE-6-POLISH-DEPLOY — Polish + Deploy Produzione

## Executive Summary
- **Feature**: Deploy backend su cloud, hosting web, release eseguibili, UX polish
- **Soluzione**: Railway/Render per backend + PostgreSQL, Vercel per SPA web, GitHub Releases per desktop
- **Impatto**: Configurazioni deploy + UX refinements
- **Confidenza**: 🟢

## Contesto

Tutto funziona in locale. Questa fase porta l'app in produzione: backend cloud, SPA web hostata, release desktop pubblicata, e rifinitura UX (dark mode, animazioni, responsive).

---

## T6.1 — Deploy Backend su Railway/Render

### Opzione A: Railway (raccomandato)

**Setup**:
1. Account personale su railway.app
2. Connect repo GitHub (privato → Railway ha accesso)
3. Auto-detect Spring Boot → build Maven
4. Environment variables:
   ```
   SPRING_DATASOURCE_URL=postgresql://<managed-url>
   SPRING_DATASOURCE_USERNAME=<user>
   SPRING_DATASOURCE_PASSWORD=<password>
   GOOGLE_CLIENT_ID=<google-client-id>
   GEMINI_API_KEY=<gemini-key>
   USDA_API_KEY=<usda-key>
   JWT_PRIVATE_KEY=<base64-encoded>
   JWT_PUBLIC_KEY=<base64-encoded>
   ```
5. Deploy automatico su push a main

### Opzione B: Render

Stessa logica, dashboard diversa. Docker-based (aggiungere Dockerfile).

**Dockerfile** (se serve):
```dockerfile
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY backend/grindfuel-web/target/grindfuel-web-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

---

## T6.2 — PostgreSQL Managed

- Railway: PostgreSQL addon integrato (1-click)
- Render: PostgreSQL addon o ElephantSQL free tier
- Flyway esegue migrations al boot
- Backup automatico (incluso in managed)

---

## T6.3 — Google OAuth Credentials (Produzione)

**Google Cloud Console**:
1. Creare progetto GCP "GrindFuel"
2. Abilitare Google Identity API
3. Creare OAuth 2.0 Client ID:
   - Tipo: Web application
   - Authorized redirect URIs:
     - `https://<backend-url>/api/auth/callback` (web)
     - `http://localhost:*/callback` (Electron dev)
     - `dev.capa.grindfuel://callback` (mobile custom scheme)
4. OAuth consent screen:
   - App name: GrindFuel
   - Scopes: email, profile, openid
   - Status: Testing → Production (richiede verifica Google se >100 utenti)

---

## T6.4 — Prima Release (v0.1.0)

**Checklist release**:
- [ ] Versione in package.json/pom.xml → `0.1.0`
- [ ] Tag git: `v0.1.0`
- [ ] GitHub Actions workflow release → produce artifact
- [ ] Upload su GitHub Releases:
  - GrindFuel-0.1.0-win-x64.exe
  - GrindFuel-0.1.0-mac-x64.dmg
  - GrindFuel-0.1.0-mac-arm64.dmg
  - GrindFuel-0.1.0-linux-x64.AppImage
- [ ] (Futuro) Upload .aab su Play Store
- [ ] (Futuro) Upload .ipa su App Store Connect

---

## T6.5 — README completo

Aggiornare README.md con:
- Screenshot dell'app (dashboard, diary, pantry)
- GIF animata del flusso AI parsing
- Requisiti di sistema
- Link download (GitHub Releases)
- Privacy policy link
- Licenza (proprietaria, closed-source)

---

## T6.6 — UX Polish

| Area | Intervento |
|------|-----------|
| Dark mode | Toggle nel menu, rispetta `prefers-color-scheme` |
| Animazioni | Transizioni route (fade), card entry (slide-up), progress bar (animate) |
| Responsive | Breakpoints: 360px (mobile), 768px (tablet), 1200px (desktop) |
| Loading states | Skeleton loaders per dashboard e liste |
| Error states | Pagine 404, errore rete, AI timeout con retry button |
| Empty states | Illustrazioni/messaggi per liste vuote |
| Haptic feedback | Vibrazione su azioni (mobile via Capacitor Haptics) |

---

## T6.7 — Web Hosting SPA

**Opzioni**:
- **Vercel**: deploy da branch, zero config per Angular, free tier
- **Render**: Static Site, serve dist/ folder
- **GitHub Pages**: gratis ma richiede repo pubblico → ❌ no

**Raccomandazione**: Vercel (account personale, connect private repo, auto-deploy).

**Configurazione Angular per SPA routing**:
- `vercel.json` o redirect rules: tutte le rotte → `index.html`

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## Ordine di implementazione

```
T6.1 (deploy backend) → T6.2 (PostgreSQL managed) → T6.3 (OAuth prod) →
T6.7 (web hosting) → T6.6 (UX polish) → T6.5 (README) → T6.4 (release v0.1.0)
```

## ⛔ Negative scope

- NON usare AWS, Azure, GCP compute (solo GCP per OAuth credentials)
- NON implementare CDN custom
- NON implementare monitoring avanzato (solo health check)
- NON implementare CI/CD per store mobile in questa fase (manual upload per v1)

## Acceptance Criteria

1. **AC1**: Backend raggiungibile su URL pubblico, `/actuator/health` → UP
2. **AC2**: Frontend web raggiungibile su URL pubblico, login funzionante
3. **AC3**: OAuth flow completo end-to-end (web + desktop + mobile)
4. **AC4**: Flyway migrations eseguite automaticamente al deploy
5. **AC5**: Push su main → auto-deploy backend (zero downtime)
6. **AC6**: GitHub Release v0.1.0 con eseguibili scaricabili
7. **AC7**: Dark mode toggle persiste tra sessioni
8. **AC8**: App responsive su 360px senza scroll orizzontale

## Rischi

1. **Cold starts Render free tier**: 30s di spin-up dopo inattività — upgrade a paid se inaccettabile
2. **Google OAuth verification**: se >100 utenti serve verifica Google (settimane) — ok per v1 in "testing"
3. **CORS in produzione**: aggiornare allowed origins con URL reali (non solo localhost)
4. **Secrets management**: JWT keys, API keys → env vars su Railway, mai in git
5. **Costo**: Railway ~$5-10/mese, Vercel free, store $99+$25 → budget ~$15/mese + store una tantum
