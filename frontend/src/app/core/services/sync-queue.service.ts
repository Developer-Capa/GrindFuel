import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { OfflineDbService, SyncQueueItem } from './offline-db.service';
import { ConnectivityService } from './connectivity.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SyncQueueService {
  private syncing = false;
  private readonly MAX_RETRIES = 5;

  constructor(
    private http: HttpClient,
    private offlineDb: OfflineDbService,
    private connectivity: ConnectivityService
  ) {
    // Auto-sync when connection is restored
    this.connectivity.connectionRestored$.subscribe(() => this.processQueue());
  }

  async processQueue(): Promise<void> {
    if (this.syncing || !this.connectivity.isOnline) return;
    this.syncing = true;

    try {
      const items = await this.offlineDb.getQueueItems();

      for (const item of items) {
        try {
          await this.executeRequest(item);
          await this.offlineDb.removeFromQueue(item.id!);
        } catch (error: any) {
          if (error?.status === 409) {
            // Conflict — force update (last-write-wins)
            await this.forceUpdate(item);
            await this.offlineDb.removeFromQueue(item.id!);
          } else {
            await this.offlineDb.incrementRetry(item.id!);
            if (item.retryCount >= this.MAX_RETRIES) {
              await this.offlineDb.removeFromQueue(item.id!);
              console.error('Sync item exceeded max retries, dropping:', item);
            }
          }
        }
      }
    } finally {
      this.syncing = false;
    }
  }

  private async executeRequest(item: SyncQueueItem): Promise<any> {
    const url = `${environment.apiUrl}${item.endpoint}`;
    switch (item.action) {
      case 'CREATE':
        return firstValueFrom(this.http.post(url, item.payload));
      case 'UPDATE':
        return firstValueFrom(this.http.put(url, item.payload));
      case 'DELETE':
        return firstValueFrom(this.http.delete(url));
      default:
        throw new Error(`Unknown action: ${item.action}`);
    }
  }

  private async forceUpdate(item: SyncQueueItem): Promise<any> {
    const url = `${environment.apiUrl}${item.endpoint}`;
    return firstValueFrom(this.http.put(url, item.payload));
  }
}
