# GrindFuel — Product Steering

## Cosa è

App desktop cross-platform per tracking nutrizionale AI-driven. L'utente descrive in linguaggio naturale cosa ha mangiato, l'AI struttura i dati, l'utente corregge se serve. Multi-utente con sync cloud, zero PII.

## Stack

- **Backend**: Java 21, Spring Boot 3.3, Maven multi-module
- **Frontend**: Angular 18, Angular Material, Electron
- **Database**: PostgreSQL 16, Flyway migrations
- **AI**: Google Gemini API (server-side only)
- **Auth**: Google OAuth 2.0 + PKCE, JWT RS256
- **Deploy**: Railway/Render (backend), GitHub Releases (desktop app)

## Architettura

Client Electron (Angular) → Backend Spring Boot (cloud) → PostgreSQL → Gemini API

## Moduli backend

| Modulo | Responsabilità |
|--------|----------------|
| grindfuel-core | Domain model, entities, DTOs, enums |
| grindfuel-service | Business logic, calcoli nutrizionali |
| grindfuel-web | REST controllers, security config, filters |
| grindfuel-persistence | JPA repositories, Flyway migrations |
| grindfuel-ai | Gemini client, prompt templates, NL parsing |

## Convenzioni

- Package base: `dev.capa.grindfuel`
- REST prefix: `/api/`
- Entities con UUID
- DTOs separati da entities (record Java)
- Test: JUnit 5 + Testcontainers (integration), Mockito (unit)
- Migrations: `V{NNN}__{description}.sql` (Flyway)
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`)

## Privacy

- Zero PII: no nome, cognome, email visibile, telefono
- Solo `google_sub` come identificatore utente
- GDPR: export + cancellazione completa su richiesta
