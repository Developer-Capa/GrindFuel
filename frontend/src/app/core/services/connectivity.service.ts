import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, filter, debounceTime } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ConnectivityService {
  private online$ = new BehaviorSubject<boolean>(navigator.onLine);

  constructor() {
    window.addEventListener('online', () => this.online$.next(true));
    window.addEventListener('offline', () => this.online$.next(false));
  }

  get isOnline$(): Observable<boolean> {
    return this.online$.asObservable();
  }

  get isOnline(): boolean {
    return this.online$.value;
  }

  /** Emits when connection is restored (debounced 2s for stability) */
  get connectionRestored$(): Observable<boolean> {
    return this.online$.pipe(
      filter(online => online),
      debounceTime(2000)
    );
  }
}
