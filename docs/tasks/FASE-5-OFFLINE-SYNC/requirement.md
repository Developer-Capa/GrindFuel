# FASE-5-OFFLINE-SYNC — Offline Mode + Sync

## Executive Summary
- **Feature**: App funzionante offline con sync automatica al ritorno della connessione
- **Soluzione**: IndexedDB locale (Dexie.js), queue di sync, conflict resolution last-write-wins
- **Impatto**: ~8 file in frontend/src/app/core/
- **Confidenza**: 🟢

## Contesto

L'utente deve poter registrare pasti anche senza connessione. I dati vengono salvati in IndexedDB locale e sincronizzati con il backend appena la connessione torna. Conflict resolution semplice: last-write-wins (il client ha ragione per i propri dati).

---

## T5.1 — IndexedDB Service

**Libreria**: Dexie.js (wrapper TypeScript per IndexedDB, ~15KB)

| File | Tipo | Responsabilità |
|------|------|----------------|
| offline-db.service.ts | Service | Dexie DB con tabelle locali |
| offline-meal.model.ts | Interface | Modello pasto offline (con syncStatus) |

### Schema IndexedDB

```typescript
import Dexie from 'dexie';

class GrindFuelDB extends Dexie {
  meals!: Table<OfflineMeal>;
  syncQueue!: Table<SyncQueueItem>;

  constructor() {
    super('grindfuel');
    this.version(1).stores({
      meals: '++localId, date, mealType, syncStatus',
      syncQueue: '++id, action, endpoint, createdAt',
    });
  }
}

interface OfflineMeal {
  localId?: number;
  serverId?: string;        // UUID dal backend (null se non ancora sincronizzato)
  date: string;
  mealType: string;
  foodName: string;
  grams: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  rawInput?: string;
  syncStatus: 'pending' | 'synced' | 'conflict';
  updatedAt: number;        // timestamp per conflict resolution
}

interface SyncQueueItem {
  id?: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  endpoint: string;
  payload: any;
  createdAt: number;
  retryCount: number;
}
```

---

## T5.2 — Sync Queue

| File | Tipo | Responsabilità |
|------|------|----------------|
| sync-queue.service.ts | Service | Gestione coda, retry, invio al backend |
| connectivity.service.ts | Service | Detecta online/offline, emette eventi |

### Logica sync

```typescript
// Quando torna la connessione
async processQueue(): Promise<void> {
  const items = await db.syncQueue.orderBy('createdAt').toArray();
  
  for (const item of items) {
    try {
      await this.http[item.action](item.endpoint, item.payload);
      await db.syncQueue.delete(item.id);
      // Aggiorna syncStatus del meal locale
    } catch (error) {
      if (error.status === 409) {
        // Conflict — last-write-wins: il nostro dato è più recente
        await this.forceUpdate(item);
      } else {
        item.retryCount++;
        if (item.retryCount >= 5) {
          // Mark as failed, notifica utente
        }
      }
    }
  }
}
```

### Connectivity detection

```typescript
@Injectable({ providedIn: 'root' })
export class ConnectivityService {
  online$ = new BehaviorSubject<boolean>(navigator.onLine);

  constructor() {
    window.addEventListener('online', () => this.online$.next(true));
    window.addEventListener('offline', () => this.online$.next(false));
    
    // Quando torna online → trigger sync
    this.online$.pipe(
      filter(online => online),
      debounceTime(2000)  // Attendi stabilità connessione
    ).subscribe(() => this.syncQueue.processQueue());
  }
}
```

---

## T5.3 — Conflict Resolution

**Strategia: Last-Write-Wins (client ha ragione)**

| Scenario | Risoluzione |
|----------|-------------|
| Pasto creato offline → backend non lo ha | CREATE al backend |
| Pasto modificato offline → backend ha versione precedente | UPDATE con timestamp più recente vince |
| Pasto eliminato offline → backend lo ha ancora | DELETE al backend |
| Pasto modificato su altro device mentre offline | Client timestamp > server timestamp → client vince |

**Implementazione**: ogni risorsa ha `updatedAt` timestamp. Il backend accetta update solo se `updatedAt` del client ≥ server. Se conflitto, risponde 409.

---

## T5.4 — Indicatore UI

| File | Tipo | Descrizione |
|------|------|-------------|
| sync-status.component.ts | Component | Icona nella toolbar |

**Stati visivi**:
- 🟢 **Synced** — tutto allineato (icona cloud check)
- 🟡 **Syncing** — sync in corso (icona cloud spinner)
- 🔴 **Offline** — senza connessione (icona cloud off)
- ⚠️ **Pending** — dati locali non ancora sincronizzati (icona cloud upload + badge numero)

---

## T5.5 — Test

- Test creazione pasto offline → verifica in IndexedDB
- Test ritorno connessione → sync automatica → pasto appare su backend
- Test conflict resolution → client vince
- Test retry su errore temporaneo (500)
- Test max retry raggiunto → item marcato failed

---

## Ordine di implementazione

```
T5.1 (IndexedDB service) → T5.2 (Sync queue + connectivity) →
T5.3 (Conflict resolution) → T5.4 (UI indicator) → T5.5 (Test)
```

## ⛔ Negative scope

- NON sincronizzare TUTTO offline (solo pasti e peso — non profilo/preferenze)
- NON implementare P2P sync tra device
- NON implementare offline per ricerca alimenti (richiede API esterna)
- NON implementare AI parsing offline (richiede Gemini)

## Acceptance Criteria

1. **AC1**: Disconnessione rete → utente può ancora registrare pasto → salvato in IndexedDB
2. **AC2**: Ritorno connessione → pasto sincronizzato automaticamente al backend
3. **AC3**: UI mostra correttamente stato offline/syncing/synced
4. **AC4**: 3 pasti registrati offline → tutti sincronizzati in ordine corretto
5. **AC5**: Conflict (modifica su due device) → last-write-wins funziona
6. **AC6**: Backend temporaneamente down (500) → retry automatico → sync quando torna

## Rischi

1. **IndexedDB size limit**: ~50MB per origin (browser) — più che sufficiente per pasti
2. **Capacitor + IndexedDB**: funziona nativamente, no plugin extra necessari
3. **Ordine sync**: le CREATE devono precedere UPDATE/DELETE sullo stesso item — ordinare per createdAt
4. **Token scaduto offline**: se accessToken scade durante offline, al ritorno il refresh potrebbe fallire → ri-login
