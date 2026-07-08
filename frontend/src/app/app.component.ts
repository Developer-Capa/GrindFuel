import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, RouterModule, RouterOutlet,
    MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule, MatButtonModule
  ],
  template: `
    <mat-toolbar color="primary" class="toolbar">
      <button mat-icon-button (click)="sidenav.toggle()" *ngIf="authService.isLoggedIn">
        <mat-icon>menu</mat-icon>
      </button>
      <span class="brand">🔥 GrindFuel</span>
      <span class="spacer"></span>
      <button mat-icon-button (click)="authService.logout()" *ngIf="authService.isLoggedIn">
        <mat-icon>logout</mat-icon>
      </button>
    </mat-toolbar>

    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" [opened]="authService.isLoggedIn" class="sidenav">
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/diary" routerLinkActive="active">
            <mat-icon matListItemIcon>restaurant</mat-icon>
            <span>Diario</span>
          </a>
          <a mat-list-item routerLink="/pantry" routerLinkActive="active">
            <mat-icon matListItemIcon>kitchen</mat-icon>
            <span>Dispensa</span>
          </a>
          <a mat-list-item routerLink="/profile" routerLinkActive="active">
            <mat-icon matListItemIcon>person</mat-icon>
            <span>Profilo</span>
          </a>
          <a mat-list-item routerLink="/preferences" routerLinkActive="active">
            <mat-icon matListItemIcon>tune</mat-icon>
            <span>Preferenze</span>
          </a>
          <a mat-list-item routerLink="/stats" routerLinkActive="active">
            <mat-icon matListItemIcon>bar_chart</mat-icon>
            <span>Statistiche</span>
          </a>
          <a mat-list-item routerLink="/food-database" routerLinkActive="active">
            <mat-icon matListItemIcon>inventory_2</mat-icon>
            <span>Database Cibi</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content class="content">
        <router-outlet></router-outlet>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .toolbar { position: fixed; top: 0; z-index: 1000; width: 100%; }
    .brand { margin-left: 8px; font-weight: 600; }
    .spacer { flex: 1; }
    .sidenav-container { margin-top: 64px; min-height: calc(100vh - 64px); }
    .sidenav { width: 220px; }
    .content { padding: 24px; overflow-y: auto; }
    .active { background: rgba(0,0,0,0.04); }
  `]
})
export class AppComponent {
  constructor(public authService: AuthService) {}
}
