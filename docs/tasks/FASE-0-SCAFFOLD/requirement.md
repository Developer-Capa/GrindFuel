# FASE-0-SCAFFOLD — Scaffold completo progetto GrindFuel

## Executive Summary
- **Problema/Feature**: Il progetto non ha ancora struttura applicativa — mancano backend, frontend, Docker e CI/CD
- **Soluzione**: Creare l'intero scaffold monorepo con Maven multi-module, Angular 18 + Electron, docker-compose e GitHub Actions
- **Impatto**: ~30 file nuovi in 2 moduli principali (backend, frontend) + infra
- **Confidenza**: 🟢

## Contesto

Il repo GrindFuel esiste su GitHub con solo configurazione `.kiro/`, KB e documentazione. Questo task crea l'ossatura completa del progetto: backend Java 21 / Spring Boot 3.3 con 5 sotto-moduli Maven, frontend Angular 18 con shell Electron, docker-compose per PostgreSQL 16 locale, e pipeline CI/CD GitHub Actions. Il risultato è un progetto compilabile e avviabile end-to-end (senza logica di business).

## Componenti impattati

| Modulo | File | Tipo | Descrizione |
|--------|------|------|-------------|
| root | docker-compose.yml | NUOVO | PostgreSQL 16 per dev locale |
| root | README.md | NUOVO | Istruzioni setup e avvio |
| backend | backend/pom.xml | NUOVO | Parent POM multi-module |
| grindfuel-core | backend/grindfuel-core/pom.xml | NUOVO | Modulo domain model |
| grindfuel-core | src/main/java/.../package-info.java | NUOVO | Package marker |
| grindfuel-persistence | backend/grindfuel-persistence/pom.xml | NUOVO | Modulo JPA + Flyway |
| grindfuel-persistence | src/main/resources/application-persistence.yml | NUOVO | Config datasource |
| grindfuel-persistence | src/main/resources/db/migration/V001__init.sql | NUOVO | Migration placeholder |
| grindfuel-service | backend/grindfuel-service/pom.xml | NUOVO | Modulo business logic |
| grindfuel-ai | backend/grindfuel-ai/pom.xml | NUOVO | Modulo Gemini client |
| grindfuel-web | backend/grindfuel-web/pom.xml | NUOVO | Modulo REST + Security |
| grindfuel-web | src/main/java/.../GrindFuelApplication.java | NUOVO | Main class Spring Boot |
| grindfuel-web | src/main/resources/application.yml | NUOVO | Config principale |
| grindfuel-web | src/test/.../GrindFuelApplicationTests.java | NUOVO | Smoke test |
| frontend | frontend/package.json | NUOVO | Dipendenze Angular + Electron + Capacitor |
| frontend | frontend/angular.json | NUOVO | Config Angular CLI |
| frontend | frontend/tsconfig.json | NUOVO | TypeScript config |
| frontend | frontend/capacitor.config.ts | NUOVO | Config Capacitor (Android + iOS) |
| frontend | frontend/src/app/ | NUOVO | Struttura app Angular |
| frontend | frontend/electron/main.ts | NUOVO | Electron main process |
| frontend | frontend/electron/preload.ts | NUOVO | Electron preload script |
| frontend | frontend/android/ | NUOVO | Progetto Android (Capacitor) |
| frontend | frontend/ios/ | NUOVO | Progetto iOS (Capacitor) |
| ci/cd | .github/workflows/ci.yml | NUOVO | Build BE + FE su push/PR |

## Dettaglio interventi

---

### 1. [root] docker-compose.yml — PostgreSQL 16 dev locale

- **Cosa fare**: Creare docker-compose con servizio PostgreSQL 16 e volume persistente
- **Confidenza**: 🟢

- **Codice target**:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: grindfuel-db
    environment:
      POSTGRES_DB: grindfuel
      POSTGRES_USER: grindfuel
      POSTGRES_PASSWORD: grindfuel_dev
    ports:
      - "5433:5432"
    volumes:
      - grindfuel-pgdata:/var/lib/postgresql/data
    networks:
      - grindfuel-net
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U grindfuel"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  grindfuel-pgdata:
    name: grindfuel-pgdata

networks:
  grindfuel-net:
    name: grindfuel-net
```

> **⚠️ ISOLAMENTO**: porta host 5433 (non 5432) per evitare conflitti con altri PostgreSQL locali. Volume e network con prefisso `grindfuel-` per evitare collisioni con altri progetti Docker.

---

### 2. [root] README.md — Istruzioni progetto

- **Cosa fare**: README con descrizione, prerequisiti, istruzioni di avvio dev
- **Confidenza**: 🟢

- **Codice target**:
```markdown
# GrindFuel 🔥

App desktop cross-platform per tracking nutrizionale AI-driven.

## Prerequisiti

- Java 21 (OpenJDK)
- Maven 3.9+
- Node.js 20 LTS + npm
- Docker + Docker Compose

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
npm start        # Angular dev server
npm run electron # Electron shell (desktop)
```

### 4. Mobile (Capacitor)
```bash
cd frontend
npm run build
npx cap sync
npx cap open android   # Apre in Android Studio
npx cap open ios       # Apre in Xcode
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
```

---

### 3. [backend] pom.xml — Parent POM multi-module

- **Cosa fare**: Parent POM con Spring Boot 3.3 BOM, Java 21, 5 moduli dichiarati
- **Confidenza**: 🟢

- **Codice target**:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.11</version>
        <relativePath/>
    </parent>

    <groupId>dev.capa.grindfuel</groupId>
    <artifactId>grindfuel-backend</artifactId>
    <version>0.1.0-SNAPSHOT</version>
    <packaging>pom</packaging>
    <name>GrindFuel Backend</name>

    <properties>
        <java.version>21</java.version>
        <maven.compiler.source>21</maven.compiler.source>
        <maven.compiler.target>21</maven.compiler.target>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>

    <modules>
        <module>grindfuel-core</module>
        <module>grindfuel-persistence</module>
        <module>grindfuel-service</module>
        <module>grindfuel-ai</module>
        <module>grindfuel-web</module>
    </modules>

    <dependencyManagement>
        <dependencies>
            <!-- Internal modules -->
            <dependency>
                <groupId>dev.capa.grindfuel</groupId>
                <artifactId>grindfuel-core</artifactId>
                <version>${project.version}</version>
            </dependency>
            <dependency>
                <groupId>dev.capa.grindfuel</groupId>
                <artifactId>grindfuel-persistence</artifactId>
                <version>${project.version}</version>
            </dependency>
            <dependency>
                <groupId>dev.capa.grindfuel</groupId>
                <artifactId>grindfuel-service</artifactId>
                <version>${project.version}</version>
            </dependency>
            <dependency>
                <groupId>dev.capa.grindfuel</groupId>
                <artifactId>grindfuel-ai</artifactId>
                <version>${project.version}</version>
            </dependency>
        </dependencies>
    </dependencyManagement>
</project>
```

**Note**:
- Usare l'ultima patch stabile di Spring Boot 3.3.x (verificare al momento dell'implementazione)
- L'ordine dei moduli rispetta le dipendenze: core → persistence → service → ai → web

---

### 4. [grindfuel-core] pom.xml + package — Domain model

- **Cosa fare**: Modulo con sole dipendenze compile-time (Jakarta Persistence API, Lombok opzionale). Contiene package base con marker.
- **Confidenza**: 🟢

- **Codice target** (`backend/grindfuel-core/pom.xml`):
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>dev.capa.grindfuel</groupId>
        <artifactId>grindfuel-backend</artifactId>
        <version>0.1.0-SNAPSHOT</version>
    </parent>

    <artifactId>grindfuel-core</artifactId>
    <name>GrindFuel Core</name>
    <description>Domain model, entities, DTOs, enums</description>

    <dependencies>
        <dependency>
            <groupId>jakarta.persistence</groupId>
            <artifactId>jakarta.persistence-api</artifactId>
        </dependency>
        <dependency>
            <groupId>jakarta.validation</groupId>
            <artifactId>jakarta.validation-api</artifactId>
        </dependency>
    </dependencies>
</project>
```

- **Struttura directory**:
```
backend/grindfuel-core/
└── src/main/java/dev/capa/grindfuel/core/
    ├── package-info.java
    ├── entity/          # (vuoto, placeholder)
    ├── dto/             # (vuoto, placeholder)
    └── enums/           # (vuoto, placeholder)
```

- **Codice target** (`package-info.java`):
```java
/**
 * GrindFuel Core — Domain model, entities, DTOs, enums.
 */
package dev.capa.grindfuel.core;
```

---

### 5. [grindfuel-persistence] pom.xml + config — JPA + Flyway

- **Cosa fare**: Modulo con Spring Data JPA, Flyway, driver PostgreSQL. Config datasource. Migration placeholder.
- **Confidenza**: 🟢

- **Codice target** (`backend/grindfuel-persistence/pom.xml`):
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>dev.capa.grindfuel</groupId>
        <artifactId>grindfuel-backend</artifactId>
        <version>0.1.0-SNAPSHOT</version>
    </parent>

    <artifactId>grindfuel-persistence</artifactId>
    <name>GrindFuel Persistence</name>
    <description>JPA repositories, Flyway migrations</description>

    <dependencies>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-core</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
        </dependency>
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-database-postgresql</artifactId>
        </dependency>
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
    </dependencies>
</project>
```

- **Struttura directory**:
```
backend/grindfuel-persistence/
├── src/main/java/dev/capa/grindfuel/persistence/
│   ├── package-info.java
│   └── repository/      # (vuoto, placeholder)
└── src/main/resources/
    └── db/migration/
        └── V001__init_placeholder.sql
```

- **Codice target** (`V001__init_placeholder.sql`):
```sql
-- Placeholder migration — schema reale in task T1.1
SELECT 1;
```

---

### 6. [grindfuel-service] pom.xml — Business logic

- **Cosa fare**: Modulo con dipendenza su core e persistence. Spring context per service beans.
- **Confidenza**: 🟢

- **Codice target** (`backend/grindfuel-service/pom.xml`):
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>dev.capa.grindfuel</groupId>
        <artifactId>grindfuel-backend</artifactId>
        <version>0.1.0-SNAPSHOT</version>
    </parent>

    <artifactId>grindfuel-service</artifactId>
    <name>GrindFuel Service</name>
    <description>Business logic, nutrition calculations</description>

    <dependencies>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-core</artifactId>
        </dependency>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-persistence</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter</artifactId>
        </dependency>
    </dependencies>
</project>
```

- **Struttura directory**:
```
backend/grindfuel-service/
└── src/main/java/dev/capa/grindfuel/service/
    ├── package-info.java
    └── (vuoto — servizi in T1.x)
```

---

### 7. [grindfuel-ai] pom.xml — Gemini client

- **Cosa fare**: Modulo con Spring WebClient per chiamate Gemini API. Dipendenza su core e service.
- **Confidenza**: 🟢

- **Codice target** (`backend/grindfuel-ai/pom.xml`):
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>dev.capa.grindfuel</groupId>
        <artifactId>grindfuel-backend</artifactId>
        <version>0.1.0-SNAPSHOT</version>
    </parent>

    <artifactId>grindfuel-ai</artifactId>
    <name>GrindFuel AI</name>
    <description>Gemini client, prompt templates, NL parsing</description>

    <dependencies>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-core</artifactId>
        </dependency>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-service</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-webflux</artifactId>
        </dependency>
    </dependencies>
</project>
```

- **Struttura directory**:
```
backend/grindfuel-ai/
└── src/main/java/dev/capa/grindfuel/ai/
    ├── package-info.java
    └── (vuoto — client Gemini in T2.x)
```

---

### 8. [grindfuel-web] pom.xml + Main class + config — REST + Security

- **Cosa fare**: Modulo eseguibile (spring-boot-maven-plugin). Contiene la Main class, application.yml e un smoke test.
- **Confidenza**: 🟢

- **Codice target** (`backend/grindfuel-web/pom.xml`):
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>dev.capa.grindfuel</groupId>
        <artifactId>grindfuel-backend</artifactId>
        <version>0.1.0-SNAPSHOT</version>
    </parent>

    <artifactId>grindfuel-web</artifactId>
    <name>GrindFuel Web</name>
    <description>REST controllers, security config, filters</description>

    <dependencies>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-core</artifactId>
        </dependency>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-service</artifactId>
        </dependency>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-ai</artifactId>
        </dependency>
        <dependency>
            <groupId>dev.capa.grindfuel</groupId>
            <artifactId>grindfuel-persistence</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>

        <!-- Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.testcontainers</groupId>
            <artifactId>postgresql</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.testcontainers</groupId>
            <artifactId>junit-jupiter</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

- **Codice target** (`GrindFuelApplication.java`):
```java
package dev.capa.grindfuel.web;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "dev.capa.grindfuel")
@EntityScan(basePackages = "dev.capa.grindfuel.core.entity")
@EnableJpaRepositories(basePackages = "dev.capa.grindfuel.persistence.repository")
public class GrindFuelApplication {

    public static void main(String[] args) {
        SpringApplication.run(GrindFuelApplication.class, args);
    }
}
```

- **Codice target** (`application.yml`):
```yaml
spring:
  application:
    name: grindfuel
  datasource:
    url: jdbc:postgresql://localhost:5433/grindfuel
    username: grindfuel
    password: grindfuel_dev
    driver-class-name: org.postgresql.Driver
  jpa:
    hibernate:
      ddl-auto: validate
    open-in-view: false
    properties:
      hibernate:
        format_sql: true
  flyway:
    enabled: true
    locations: classpath:db/migration

server:
  port: 8080
  servlet:
    context-path: /

management:
  endpoints:
    web:
      exposure:
        include: health,info
```

- **Codice target** (`GrindFuelApplicationTests.java`):
```java
package dev.capa.grindfuel.web;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest
@Testcontainers
class GrindFuelApplicationTests {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("grindfuel_test")
            .withUsername("test")
            .withPassword("test");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Test
    void contextLoads() {
    }
}
```

- **Struttura directory**:
```
backend/grindfuel-web/
├── src/main/java/dev/capa/grindfuel/web/
│   └── GrindFuelApplication.java
├── src/main/resources/
│   └── application.yml
└── src/test/java/dev/capa/grindfuel/web/
    └── GrindFuelApplicationTests.java
```

---

### 9. [frontend] Angular 18 + Electron + Capacitor scaffold

- **Cosa fare**: Scaffold Angular 18 con struttura feature-based, Angular Material, shell Electron minimale, e Capacitor per Android/iOS.
- **Confidenza**: 🟢

- **Generazione**: Usare Angular CLI per lo scaffold base, poi aggiungere Electron e Capacitor.

```bash
# Comandi di generazione (per il developer)
cd frontend
npx @angular/cli@18 new grindfuel --directory=. --routing --style=scss --ssr=false --skip-git

# Angular Material
ng add @angular/material

# Electron
npm install --save-exact electron@31.0.0 electron-builder@24.13.3

# Capacitor
npm install --save-exact @capacitor/core@6.1.0 @capacitor/cli@6.1.0
npm install --save-exact @capacitor/app@6.0.0 @capacitor/haptics@6.0.0 @capacitor/keyboard@6.0.0 @capacitor/status-bar@6.0.0
npx cap init grindfuel dev.capa.grindfuel --web-dir=dist/grindfuel/browser
npx cap add android
npx cap add ios
```

- **Struttura directory target** (post-scaffold):
```
frontend/
├── package.json
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
├── capacitor.config.ts
├── src/
│   ├── index.html
│   ├── main.ts
│   ├── styles.scss
│   └── app/
│       ├── app.component.ts
│       ├── app.component.html
│       ├── app.component.scss
│       ├── app.routes.ts
│       ├── app.config.ts
│       ├── core/
│       │   ├── services/       # (vuoto — auth in T3.2)
│       │   ├── interceptors/   # (vuoto — JWT in T3.2)
│       │   └── guards/         # (vuoto — auth guard in T3.2)
│       ├── shared/
│       │   ├── components/     # (vuoto)
│       │   └── pipes/          # (vuoto)
│       └── features/
│           ├── dashboard/      # (vuoto — T3.4)
│           ├── diary/          # (vuoto — T3.5)
│           ├── pantry/         # (vuoto — T3.7)
│           ├── profile/        # (vuoto — T3.8)
│           ├── preferences/    # (vuoto — T3.9)
│           └── stats/          # (vuoto — T3.10)
├── electron/
│   ├── main.ts
│   └── preload.ts
├── android/                    # Generato da Capacitor
│   ├── app/
│   ├── build.gradle
│   ├── gradle/
│   └── ...
└── ios/                        # Generato da Capacitor
    ├── App/
    ├── App.xcworkspace
    └── ...
```

- **Codice target** (`frontend/capacitor.config.ts`):
```typescript
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.capa.grindfuel',
  appName: 'GrindFuel',
  webDir: 'dist/grindfuel/browser',
  server: {
    // In dev, punta al server Angular locale
    // url: 'http://10.0.2.2:4200',  // Decommentare per dev su emulatore Android
    cleartext: false,
  },
  plugins: {
    StatusBar: {
      style: 'dark',
    },
    Keyboard: {
      resize: 'body',
    },
  },
};

export default config;
```

- **Codice target** (`frontend/electron/main.ts`):
```typescript
import { app, BrowserWindow } from 'electron';
import * as path from 'path';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'GrindFuel',
  });

  // In dev, load from Angular dev server
  const isDev = process.env['NODE_ENV'] === 'development';
  if (isDev) {
    mainWindow.loadURL('http://localhost:4200');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/grindfuel/browser/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
```

- **Codice target** (`frontend/electron/preload.ts`):
```typescript
import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },
});
```

- **Aggiunte a `package.json`** (scripts sezione):
```json
{
  "scripts": {
    "start": "ng serve",
    "build": "ng build",
    "test": "ng test",
    "lint": "ng lint",
    "electron": "NODE_ENV=development electron electron/main.js",
    "electron:build": "ng build && electron-builder",
    "cap:sync": "ng build && npx cap sync",
    "cap:android": "npx cap open android",
    "cap:ios": "npx cap open ios"
  },
  "main": "electron/main.js"
}
```

- **Note su Capacitor**:
  - `android/` e `ios/` sono generati da `npx cap add` — contengono i progetti nativi
  - Dopo ogni build Angular, eseguire `npx cap sync` per copiare dist/ nei progetti nativi
  - Per pubblicazione su store: firme e configurazioni in Fase 4
  - appId `dev.capa.grindfuel` — deve corrispondere all'ID sugli store

---

### 10. [ci/cd] .github/workflows/ci.yml — Build pipeline

- **Cosa fare**: GitHub Actions workflow che builda backend (Maven) e frontend (npm) su push e PR a main
- **Confidenza**: 🟢

- **Codice target** (`.github/workflows/ci.yml`):
```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  backend:
    name: Build Backend
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: grindfuel_test
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
        options: >-
          --health-cmd="pg_isready -U test"
          --health-interval=5s
          --health-timeout=3s
          --health-retries=5

    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          java-version: '21'
          distribution: 'temurin'
          cache: 'maven'

      - name: Build & Test
        run: mvn clean verify --batch-mode --no-transfer-progress
        env:
          SPRING_DATASOURCE_URL: jdbc:postgresql://localhost:5432/grindfuel_test
          SPRING_DATASOURCE_USERNAME: test
          SPRING_DATASOURCE_PASSWORD: test

  frontend:
    name: Build Frontend
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend

    steps:
      - uses: actions/checkout@v4

      - name: Set up Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint --if-present

      - name: Build
        run: npm run build

      - name: Test
        run: npm run test -- --watch=false --browsers=ChromeHeadless
```

---

## Ordine di implementazione

```
1. docker-compose.yml (infra locale)
2. backend/pom.xml (parent)
3. grindfuel-core (pom + package)
4. grindfuel-persistence (pom + config + migration placeholder)
5. grindfuel-service (pom + package)
6. grindfuel-ai (pom + package)
7. grindfuel-web (pom + Main + application.yml + smoke test)
8. frontend/ (Angular CLI scaffold + struttura cartelle + Electron + Capacitor)
9. README.md
10. .github/workflows/ci.yml
```

Dipendenze: 2→3→4→5→6→7 (catena Maven), 8 indipendente da 2-7, 10 richiede 2-8.

## DB Migration (se necessaria)

Non applicabile per questo task — la migration placeholder `V001__init_placeholder.sql` è solo un segnaposto. Lo schema reale è in T1.1.

## 🔒 Isolamento infrastrutturale

Questo progetto è **100% separato** da qualsiasi infra lavorativa o di altri progetti:

| Risorsa | Scelta | Motivazione |
|---------|--------|-------------|
| Repository | GitHub **PRIVATO** (`Developer-Capa/GrindFuel`) | Codice sorgente mai visibile pubblicamente |
| Distribuzione | Solo eseguibili via GitHub Releases | Gli utenti scaricano .exe/.dmg/.AppImage, non il codice |
| Database dev | Docker container dedicato, porta **5433**, volume `grindfuel-pgdata`, network `grindfuel-net` | Nessun conflitto con PostgreSQL esistenti |
| Database prod | PostgreSQL managed su Railway/Render (account personale) | Zero AWS, zero infra aziendale |
| CI/CD | GitHub Actions su repo **Developer-Capa/GrindFuel** | Nessun runner aziendale |
| Cloud | Railway o Render (account personale) | Nessun contatto con AWS, Azure, GCP aziendali |
| Node modules | Locali a `frontend/` | Nessun pacchetto globale |
| Maven artifacts | Locali a `~/.m2` (standard) | Nessun deploy su Nexus/Artifactory aziendali |
| Docker | Container/volume/network tutti con prefisso `grindfuel-` | Nessuna collisione con altri compose |

**DIVIETI ASSOLUTI**:
- Non rendere il repo pubblico — MAI
- Non usare, referenziare, o dipendere da account AWS, macchine hosted lavorative, VPN aziendali, registry privati, o qualsiasi risorsa di altri progetti
- Non distribuire il codice sorgente — solo eseguibili compilati

## ⛔ Negative scope

- **NON** implementare logica di business (service, controller, entity reali)
- **NON** configurare Spring Security / OAuth (è T1.3)
- **NON** creare entity JPA reali (è T1.2)
- **NON** configurare Gemini API key o client reale (è T2.1)
- **NON** implementare temi Angular Material o componenti UI (è T3.1+)
- **NON** configurare electron-builder per firma/notarizzazione (è T4.5)
- **NON** modificare file in `.kiro/` o `kb/` (già completi)
- **NON** spostare `design.md`, `tasks.md`, `requirements.md` — rimangono nella root per ora

## Acceptance Criteria

### AC1 — Build backend compila
**Given** il developer ha clonato il repo e ha Java 21 + Maven 3.9+
**When** esegue `cd backend && mvn clean install -DskipTests`
**Then** la build termina con SUCCESS e produce `grindfuel-web-0.1.0-SNAPSHOT.jar`

### AC2 — Smoke test backend passa con Testcontainers
**Given** Docker è in esecuzione
**When** esegue `cd backend && mvn clean verify`
**Then** `GrindFuelApplicationTests.contextLoads()` passa (Spring context si avvia con PostgreSQL Testcontainers)

### AC3 — Backend si avvia con docker-compose
**Given** `docker compose up -d` è stato eseguito (PostgreSQL attivo su porta 5433)
**When** esegue `cd backend && mvn spring-boot:run -pl grindfuel-web`
**Then** l'applicazione si avvia su porta 8080, Flyway esegue migration placeholder, `/actuator/health` risponde `{"status": "UP"}`

### AC4 — Frontend compila
**Given** Node.js 20 installato
**When** esegue `cd frontend && npm install && npm run build`
**Then** la build produce `dist/grindfuel/browser/index.html` senza errori

### AC5 — Frontend Angular dev server funziona
**Given** dipendenze installate
**When** esegue `npm start`
**Then** Angular dev server risponde su `http://localhost:4200` con la pagina di default

### AC6 — Electron shell si avvia
**Given** Angular dev server in esecuzione su porta 4200
**When** esegue `npm run electron`
**Then** si apre finestra Electron con contenuto Angular, titolo "GrindFuel"

### AC7 — CI pipeline verde
**Given** il codice è pushato su un branch con PR verso main
**When** GitHub Actions esegue il workflow
**Then** job `backend` e `frontend` terminano entrambi con successo

### AC8 — Struttura cartelle corretta (edge case)
**Given** il repo è clonato
**When** si verifica la struttura con `find . -type d`
**Then** esistono tutte le directory previste: `backend/grindfuel-{core,persistence,service,ai,web}/src/main/java/dev/capa/grindfuel/...`, `frontend/src/app/{core,shared,features}/...`, `frontend/electron/`, `frontend/android/`, `frontend/ios/`

### AC9 — Capacitor sync funziona
**Given** Angular build completata (`npm run build`)
**When** esegue `npx cap sync`
**Then** dist/ viene copiato nei progetti nativi senza errori, `android/app/src/main/assets/public/` contiene `index.html`

### AC10 — Progetto Android si apre in Android Studio
**Given** Capacitor sync completato, Android Studio installato
**When** esegue `npx cap open android`
**Then** Android Studio si apre col progetto `frontend/android/`, build Gradle senza errori critici

### AC11 — Errore: PostgreSQL non raggiungibile
**Given** docker-compose NON è stato avviato
**When** esegue `mvn spring-boot:run -pl grindfuel-web`
**Then** l'applicazione fallisce con messaggio chiaro di connessione rifiutata (non stack trace criptico)

## Test

| ID | Scenario | Tipo | Priorità |
|----|----------|------|----------|
| T-001 | `mvn clean install -DskipTests` compila senza errori | Build | 🔴 |
| T-002 | `mvn clean verify` con Testcontainers → context loads | Integration | 🔴 |
| T-003 | `docker compose up` + `mvn spring-boot:run` → health UP | E2E locale | 🔴 |
| T-004 | `npm install && npm run build` → dist/ generato | Build | 🔴 |
| T-005 | `npm start` → localhost:4200 risponde | Dev server | 🟡 |
| T-006 | `npm run electron` → finestra si apre | Desktop | 🟡 |
| T-007 | CI workflow completa su PR | CI/CD | 🔴 |
| T-008 | Struttura cartelle match design.md | Strutturale | 🟡 |
| T-009 | Nessun import circolare tra moduli Maven | Architettura | 🟡 |

## Rischi e note

1. **Versione Spring Boot**: specificata 3.3.11 nel POM — al momento dell'implementazione verificare l'ultima patch stabile 3.3.x
2. **Electron + Angular versioning**: electron-builder e Angular CLI devono essere compatibili. Usare versioni LTS/stable.
3. **Testcontainers richiede Docker**: la CI deve avere Docker disponibile (ubuntu-latest lo ha di default)
4. **Package-lock.json**: deve essere committato per `npm ci` in CI — generarlo con `npm install` e committarlo
5. **SCSS vs CSS**: design.md non specifica — scelto SCSS per flessibilità temi Angular Material (futuro T3.1)
6. **SSR disabilitato**: Angular 18 propone SSR per default — disabilitato perché l'app gira in Electron/Capacitor (client-only)
7. **Capacitor Android SDK**: richiede Android Studio + SDK 34+ installato per compilare. Non necessario per lo scaffold (solo per TC-016)
8. **Capacitor iOS**: richiede macOS + Xcode per compilare. Su Linux lo scaffold crea la directory `ios/` ma non si può testare la build
9. **Repository PRIVATO**: verificare che GitHub Releases sia accessibile senza login (possibile con link diretto anche su repo privati se release è pubblica)
10. **App Store & Play Store**: richiedono account developer (Apple $99/anno, Google $25 una tantum) — non bloccante per scaffold, serve per Fase 4
