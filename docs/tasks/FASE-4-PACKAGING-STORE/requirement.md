# FASE-4-PACKAGING-STORE — Packaging & Store Distribution

## Executive Summary
- **Feature**: Build e distribuzione app su Desktop (3 OS), Google Play Store, Apple App Store
- **Soluzione**: electron-builder per desktop, Capacitor + Gradle/Xcode per mobile, GitHub Actions per CI/CD release
- **Impatto**: ~10 file di configurazione + workflow CI/CD
- **Confidenza**: 🟢

## Contesto

L'app Angular è pronta e funzionante. Questa fase la impacchetta per distribuzione reale:
- **Desktop**: .exe (Windows), .dmg (macOS), .AppImage (Linux) via GitHub Releases
- **Android**: APK/AAB firmato → Google Play Store
- **iOS**: IPA firmato → Apple App Store

Il repo resta **PRIVATO** — solo gli eseguibili/app sono pubblici.

---

## T4.1 — Electron main process (già scaffold)

Già implementato in Fase 0. Verificare/aggiornare:
- `electron/main.ts` — window management
- `electron/preload.ts` — context bridge

---

## T4.2 — Deep link handler OAuth

**Electron** (desktop):
```typescript
// In main.ts — registrare protocollo custom
app.setAsDefaultProtocolClient('grindfuel');

// Gestire deep link
app.on('open-url', (event, url) => {
  // url = grindfuel://callback?code=xxx
  // Estrarre code e inviare alla renderer window
  mainWindow?.webContents.send('oauth-callback', url);
});
```

**Capacitor** (mobile):
- Plugin `@capacitor/app` già incluso
- Configurare custom URL scheme in `android/app/src/main/AndroidManifest.xml`
- Configurare `capacitor.config.ts` con `appUrlOpen` listener

---

## T4.3 — Auto-updater (Desktop)

| File | Descrizione |
|------|-------------|
| electron/auto-updater.ts | Config electron-updater per GitHub Releases |

```typescript
import { autoUpdater } from 'electron-updater';

export function setupAutoUpdater(): void {
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', () => {
    // Notifica UI: "Aggiornamento disponibile"
  });

  autoUpdater.on('update-downloaded', () => {
    // Notifica UI: "Riavvia per aggiornare"
  });

  autoUpdater.checkForUpdatesAndNotify();
}
```

**Requisiti**:
- Release su GitHub con asset firmati
- Versioning semver in package.json
- `publish` config in electron-builder → GitHub

---

## T4.4 — Build Desktop (electron-builder)

**File**: `frontend/electron-builder.yml`

```yaml
appId: dev.capa.grindfuel
productName: GrindFuel
directories:
  output: release

win:
  target:
    - target: nsis
      arch: [x64]
  icon: assets/icon.ico

mac:
  target:
    - target: dmg
      arch: [x64, arm64]
  icon: assets/icon.icns
  category: public.app-category.healthcare-fitness

linux:
  target:
    - target: AppImage
      arch: [x64]
  icon: assets/icon.png
  category: Utility

publish:
  provider: github
  owner: Developer-Capa
  repo: GrindFuel
  private: true
```

**Script** in package.json:
```json
{
  "electron:dist": "ng build --configuration production && electron-builder --publish never",
  "electron:release": "ng build --configuration production && electron-builder --publish always"
}
```

---

## T4.5 — Signing (opzionale v1)

- **Windows**: Extended Validation (EV) code signing certificate (~$200-500/anno) — skip per v1
- **macOS**: Apple Developer Program ($99/anno) + notarization
- **Linux**: non richiede firma

Per v1: distribuire senza firma (utente vedrà warning "app non verificata"). Aggiungere firma in v1.1.

---

## T4.6 — Build Android (Capacitor)

### Prerequisiti
- Android Studio con SDK 34+
- Keystore per firma APK/AAB

### Steps
```bash
cd frontend
ng build --configuration production
npx cap sync android
cd android
./gradlew bundleRelease  # Produce .aab per Play Store
```

### Configurazione firma (`android/app/build.gradle`):
```gradle
android {
    signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_PATH") ?: "release.keystore")
            storePassword System.getenv("KEYSTORE_PASSWORD") ?: ""
            keyAlias System.getenv("KEY_ALIAS") ?: "grindfuel"
            keyPassword System.getenv("KEY_PASSWORD") ?: ""
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### Google Play Store
- Account developer Google ($25 una tantum)
- App listing: nome, descrizione, screenshot, privacy policy
- Privacy policy URL obbligatoria (anche se zero PII)

---

## T4.7 — Build iOS (Capacitor)

### Prerequisiti
- macOS + Xcode 15+
- Apple Developer Program ($99/anno)
- Provisioning profile + certificato distribuzione

### Steps
```bash
cd frontend
ng build --configuration production
npx cap sync ios
cd ios/App
xcodebuild -workspace App.xcworkspace -scheme App -configuration Release archive
```

### App Store Connect
- Bundle ID: `dev.capa.grindfuel`
- App listing: nome, descrizione, screenshot, privacy policy
- Review Apple (~1-3 giorni)

---

## T4.8 — CI/CD Release Workflow

**File**: `.github/workflows/release.yml`

```yaml
name: Release

on:
  push:
    tags: ['v*']

jobs:
  desktop:
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: cd frontend && npm ci
      - run: cd frontend && npm run electron:release
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}

  android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: cd frontend && npm ci && npm run build
      - run: cd frontend && npx cap sync android
      - run: cd frontend/android && ./gradlew bundleRelease
        env:
          KEYSTORE_PATH: ${{ secrets.KEYSTORE_PATH }}
          KEYSTORE_PASSWORD: ${{ secrets.KEYSTORE_PASSWORD }}
          KEY_ALIAS: ${{ secrets.KEY_ALIAS }}
          KEY_PASSWORD: ${{ secrets.KEY_PASSWORD }}
      - uses: actions/upload-artifact@v4
        with:
          name: android-aab
          path: frontend/android/app/build/outputs/bundle/release/*.aab
```

---

## Ordine di implementazione

```
T4.1 (verifica electron) → T4.2 (deep link OAuth) → T4.3 (auto-updater) →
T4.4 (electron-builder config) → T4.6 (Android build) → T4.7 (iOS build) →
T4.8 (CI/CD release) → T4.5 (signing, opzionale)
```

## ⛔ Negative scope

- NON fare code signing per v1 (warning accettabile)
- NON pubblicare effettivamente sugli store in questa fase (solo build funzionante)
- NON implementare in-app purchase
- NON implementare analytics/crash reporting

## Acceptance Criteria

1. **AC1**: `npm run electron:dist` produce .exe/.dmg/.AppImage funzionanti
2. **AC2**: App Electron si avvia da pacchetto (non da dev server)
3. **AC3**: Auto-updater detecta nuova release su GitHub
4. **AC4**: OAuth deep link funziona da app pacchettizzata (Electron)
5. **AC5**: `gradlew bundleRelease` produce .aab firmato senza errori
6. **AC6**: APK installabile su device Android reale → app funziona
7. **AC7**: CI workflow release genera artifact per 3 OS + Android
8. **AC8**: OAuth flow funziona su app mobile (Capacitor in-app browser)

## Rischi

1. **Apple Review**: può rifiutare per motivi UI/privacy — prevedere 1-2 iterazioni
2. **Electron size**: ~100MB per piattaforma — accettabile per desktop
3. **Android minSdk**: Capacitor 6 richiede minSdk 22 (Android 5.1+) — ok
4. **macOS notarization**: senza firma Apple, Gatekeeper blocca l'app — utenti devono fare right-click→apri
5. **GitHub Releases su repo privato**: accessibili solo a collaboratori — valutare hosting alternativo per distribuzione pubblica
