import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { GoogleAuthService } from '../../core/services/google-auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>🔥 GrindFuel</mat-card-title>
          <mat-card-subtitle>Tracking nutrizionale AI-driven</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>Accedi per iniziare a tracciare la tua alimentazione.</p>
          <div #googleBtn class="google-btn"></div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex; justify-content: center; align-items: center;
      height: 100vh; background: var(--gf-bg-primary);
    }
    .login-card {
      max-width: 400px; width: 100%; padding: 32px;
      background: var(--gf-bg-surface); border: 1px solid var(--gf-border);
      border-radius: var(--gf-radius);
    }
    .login-card p { color: var(--gf-text-secondary); }
    .google-btn { margin-top: 24px; display: flex; justify-content: center; }
  `]
})
export class LoginComponent implements AfterViewInit {
  @ViewChild('googleBtn') googleBtn!: ElementRef;

  constructor(private googleAuth: GoogleAuthService) {}

  ngAfterViewInit(): void {
    // Piccolo delay per assicurarsi che lo script GIS sia caricato
    setTimeout(() => {
      this.googleAuth.renderButton(this.googleBtn.nativeElement);
    }, 100);
  }
}
