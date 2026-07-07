import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';

export interface OfflineMeal {
  localId?: number;
  serverId?: string;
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
  updatedAt: number;
}

export interface SyncQueueItem {
  id?: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  endpoint: string;
  payload: any;
  createdAt: number;
  retryCount: number;
}

@Injectable({ providedIn: 'root' })
export class OfflineDbService extends Dexie {
  meals!: Table<OfflineMeal, number>;
  syncQueue!: Table<SyncQueueItem, number>;

  constructor() {
    super('grindfuel');
    this.version(1).stores({
      meals: '++localId, date, mealType, syncStatus',
      syncQueue: '++id, action, endpoint, createdAt',
    });
  }

  async addOfflineMeal(meal: Omit<OfflineMeal, 'localId'>): Promise<number> {
    return this.meals.add(meal as OfflineMeal);
  }

  async getPendingMeals(): Promise<OfflineMeal[]> {
    return this.meals.where('syncStatus').equals('pending').toArray();
  }

  async markSynced(localId: number, serverId: string): Promise<void> {
    await this.meals.update(localId, { syncStatus: 'synced', serverId });
  }

  async addToSyncQueue(item: Omit<SyncQueueItem, 'id'>): Promise<number> {
    return this.syncQueue.add(item as SyncQueueItem);
  }

  async getQueueItems(): Promise<SyncQueueItem[]> {
    return this.syncQueue.orderBy('createdAt').toArray();
  }

  async removeFromQueue(id: number): Promise<void> {
    await this.syncQueue.delete(id);
  }

  async incrementRetry(id: number): Promise<void> {
    const item = await this.syncQueue.get(id);
    if (item) {
      await this.syncQueue.update(id, { retryCount: item.retryCount + 1 });
    }
  }
}
