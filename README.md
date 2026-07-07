# GrindFuel 🔥

App cross-platform per tracking nutrizionale AI-driven.

## Prerequisiti

- Java 21 (OpenJDK)
- Maven 3.9+
- Node.js 20 LTS + npm
- Docker + Docker Compose
- Android Studio (opzionale, per build mobile)

## Quick Start

### 1. Database
```bash
docker compose up -d
# PostgreSQL disponibile su localhost:5433
```

### 2. Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run -pl grindfuel-web
```

### 3. Frontend
```bash
cd frontend
npm install
npm start        # Angular dev server (http://localhost:4200)
npm run electron # Electron shell (desktop)
```

### 4. Mobile (Capacitor)
```bash
cd frontend
npm run build
npx cap sync
npx cap open android   # Apre in Android Studio
npx cap open ios       # Apre in Xcode (solo macOS)
```

## Piattaforme

| Piattaforma | Tech | Distribuzione |
|-------------|------|---------------|
| Web | Angular 18 (SPA) | Browser |
| Desktop | Angular + Electron | GitHub Releases |
| Android | Angular + Capacitor | Google Play Store |
| iOS | Angular + Capacitor | Apple App Store |

## Struttura

```
GrindFuel/
├── backend/     # Java 21, Spring Boot 3.3 (Maven multi-module)
├── frontend/    # Angular 18 + Electron + Capacitor
│   ├── src/     # Codebase condiviso
│   ├── electron/# Shell desktop
│   ├── android/ # Progetto nativo Android
│   └── ios/     # Progetto nativo iOS
├── docs/        # Specifiche, ADR, task
├── kb/          # Knowledge base
└── .kiro/       # Agenti AI
```

## Verifica

```bash
# Backend build
cd backend && mvn clean verify

# Frontend build
cd frontend && npm run build

# Health check (dopo avvio)
curl http://localhost:8080/actuator/health
```
