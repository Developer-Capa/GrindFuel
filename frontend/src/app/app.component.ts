import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet, MatIconModule],
  template: `
    <div class="app-shell">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar__brand">
          <span class="sidebar__logo">🔥</span>
          <span class="sidebar__title">GrindFuel</span>
        </div>

        <nav class="sidebar__nav">
          <a class="sidebar__link"
             *ngFor="let item of navItems"
             [routerLink]="item.route"
             routerLinkActive="sidebar__link--active">
            <mat-icon class="sidebar__icon">{{ item.icon }}</mat-icon>
            <span class="sidebar__label">{{ item.label }}</span>
          </a>
        </nav>

        <div class="sidebar__footer">
          <div class="sidebar__profile">
            <div class="sidebar__avatar">GF</div>
            <div class="sidebar__profile-info">
              <span class="sidebar__profile-name">Profilo</span>
              <span class="sidebar__profile-meta">25 anni · 102 kg</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    // === SIDEBAR ===
    .sidebar {
      width: var(--gf-sidebar-width);
      min-width: var(--gf-sidebar-width);
      background: var(--gf-bg-secondary);
      border-right: 1px solid var(--gf-border);
      display: flex;
      flex-direction: column;
      padding: 24px 12px;
    }

    .sidebar__brand {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px 24px;
    }

    .sidebar__logo {
      font-size: 24px;
    }

    .sidebar__title {
      font-size: 16px;
      font-weight: 700;
      color: var(--gf-text-primary);
    }

    .sidebar__nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }

    .sidebar__link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--gf-radius-xs);
      color: var(--gf-text-secondary);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: var(--gf-transition);

      &:hover {
        background: var(--gf-bg-surface);
        color: var(--gf-text-primary);
      }

      &--active {
        background: var(--gf-accent);
        color: #000;

        .sidebar__icon {
          color: #000;
        }

        &:hover {
          background: var(--gf-accent-hover);
          color: #000;
        }
      }
    }

    .sidebar__icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: var(--gf-text-secondary);
    }

    .sidebar__label {
      white-space: nowrap;
    }

    .sidebar__footer {
      padding-top: 16px;
      border-top: 1px solid var(--gf-border);
    }

    .sidebar__profile {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
    }

    .sidebar__avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--gf-accent);
      color: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
    }

    .sidebar__profile-info {
      display: flex;
      flex-direction: column;
    }

    .sidebar__profile-name {
      font-size: 13px;
      font-weight: 600;
      color: var(--gf-text-primary);
    }

    .sidebar__profile-meta {
      font-size: 11px;
      color: var(--gf-text-muted);
    }

    // === MAIN CONTENT ===
    .main-content {
      flex: 1;
      overflow-y: auto;
      padding: 32px 40px;
      background: var(--gf-bg-primary);
    }
  `]
})
export class AppComponent {
  navItems = [
    { route: '/dashboard', icon: 'grid_view', label: 'Dashboard' },
    { route: '/diary', icon: 'edit_note', label: 'Diario' },
    { route: '/pantry', icon: 'inventory_2', label: 'Dispensa' },
    { route: '/profile', icon: 'person', label: 'Profilo' },
    { route: '/preferences', icon: 'more_horiz', label: 'Preferenze' },
    { route: '/stats', icon: 'insights', label: 'Statistiche' },
    { route: '/food-database', icon: 'database', label: 'Database Cibi' },
  ];
}
