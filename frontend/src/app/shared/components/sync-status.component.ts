import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConnectivityService } from '../../core/services/connectivity.service';

@Component({
  selector: 'app-sync-status',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTooltipModule],
  template: `
    <mat-icon
      [matTooltip]="statusLabel"
      [class]="statusClass">
      {{ statusIcon }}
    </mat-icon>
  `,
  styles: [`
    .synced { color: #4caf50; }
    .offline { color: #f44336; }
  `]
})
export class SyncStatusComponent {
  constructor(private connectivity: ConnectivityService) {}

  get statusIcon(): string {
    return this.connectivity.isOnline ? 'cloud_done' : 'cloud_off';
  }

  get statusLabel(): string {
    return this.connectivity.isOnline ? 'Online — sincronizzato' : 'Offline';
  }

  get statusClass(): string {
    return this.connectivity.isOnline ? 'synced' : 'offline';
  }
}
