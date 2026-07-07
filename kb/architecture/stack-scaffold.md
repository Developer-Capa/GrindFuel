---
area: architecture/scaffold
type: architecture
tags: [maven, multi-module, angular, electron, docker, scaffold, java21, spring-boot]
updated: 2026-07-07
related: [architecture/isolation-policy.md]
---

# Stack Scaffold — Struttura progetto

## Backend (Maven multi-module)

```
backend/
├── pom.xml                    # Parent: SB 3.3.x, Java 21
├── grindfuel-core/            # Entities, DTOs, enums (Jakarta Persistence API)
├── grindfuel-persistence/     # Spring Data JPA, Flyway, PostgreSQL driver
├── grindfuel-service/         # Business logic (dipende da core + persistence)
├── grindfuel-ai/              # Gemini client via WebFlux (dipende da core + service)
└── grindfuel-web/             # REST, Security, Actuator (dipende da tutti)
```

## Grafo dipendenze

```
core ← persistence ← service ← ai ← web
```

Nessuna dipendenza circolare. Solo `grindfuel-web` è eseguibile (spring-boot-maven-plugin).

## Frontend

- Angular 18 (standalone components, no SSR)
- Angular Material per UI
- **1 codebase, 3 shell**:
  - **Web**: SPA servita da browser
  - **Desktop**: Electron 31+ (GitHub Releases)
  - **Mobile**: Capacitor 6 → Android (Play Store) + iOS (App Store)
- Struttura feature-based: `core/`, `shared/`, `features/{dashboard,diary,pantry,profile,preferences,stats}`
- appId: `dev.capa.grindfuel`

## Convenzioni

- GroupId: `dev.capa.grindfuel`
- Package base: `dev.capa.grindfuel.{modulo}`
- Main class: `dev.capa.grindfuel.web.GrindFuelApplication`
- Porta backend: 8080
- Porta Angular dev: 4200
- Porta PostgreSQL dev: **5433** (non 5432, per isolamento)

## Vedi anche
- [[architecture/isolation-policy.md]]
