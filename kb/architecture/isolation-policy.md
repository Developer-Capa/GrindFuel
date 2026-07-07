---
area: architecture/infra
type: architecture
tags: [isolamento, docker, deploy, sicurezza, infra]
updated: 2026-07-07
related: [architecture/stack-scaffold.md]
---

# Isolation Policy — Infra separata

## Vincolo

GrindFuel **NON deve mai** usare, referenziare o dipendere da infrastruttura lavorativa o di altri progetti.

## Repository

- Repo GitHub **PRIVATO** — codice sorgente mai pubblico
- Distribuzione:
  - **Desktop**: eseguibili (.exe, .dmg, .AppImage) via GitHub Releases
  - **Android**: Google Play Store (APK/AAB firmato)
  - **iOS**: Apple App Store (IPA firmato)
  - **Web**: SPA hostata su Render/Vercel (account personale)
- Nessun accesso al codice sorgente per utenti esterni

## Cosa è vietato

- Account AWS (qualsiasi)
- Macchine hostate da progetti lavorativi
- VPN aziendali
- Registry Docker privati aziendali
- Nexus/Artifactory aziendali
- Runner CI/CD aziendali
- Database condivisi

## Cosa è consentito

| Risorsa | Scelta |
|---------|--------|
| Database dev | Docker container locale, porta **5433**, volume `grindfuel-pgdata` |
| Database prod | PostgreSQL managed su Railway/Render (account personale) |
| CI/CD | GitHub Actions su repo `Developer-Capa/GrindFuel` |
| Cloud prod | Railway o Render (account personale) |
| Docker | Container/volume/network con prefisso `grindfuel-` |

## Porta 5433

Scelta deliberata per evitare conflitti con PostgreSQL esistenti (lavoro o altri progetti) sulla porta standard 5432.

## Vedi anche
- [[architecture/stack-scaffold.md]]
