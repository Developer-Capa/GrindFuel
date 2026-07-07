import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule, MatIconModule],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>🔥 GrindFuel</mat-card-title>
          <mat-card-subtitle>Tracking nutrizionale AI-driven</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>Accedi per iniziare a tracciare la tua alimentazione.</p>
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-raised-button color="primary" (click)="loginWithGoogle()">
            <mat-icon>login</mat-icon>
            Accedi con Google
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex; justify-content: center; align-items: center;
      height: calc(100vh - 128px);
    }
    .login-card { max-width: 400px; width: 100%; padding: 24px; }
  `]
})
export class LoginComponent {
  loginWithGoogle(): void {
    // TODO: Implementare OAuth flow con Google
    console.log('Google login triggered');
  }
}
