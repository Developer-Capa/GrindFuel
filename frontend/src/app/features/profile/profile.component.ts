import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatInputModule, MatSelectModule, MatButtonModule, MatSnackBarModule],
  template: `
    <h2>Profilo</h2>

    <mat-card class="profile-card">
      <mat-card-content>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Età</mat-label>
            <input matInput type="number" [(ngModel)]="profile.age">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Altezza (cm)</mat-label>
            <input matInput type="number" [(ngModel)]="profile.heightCm">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Peso (kg)</mat-label>
            <input matInput type="number" [(ngModel)]="profile.weightKg">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Sesso</mat-label>
            <mat-select [(ngModel)]="profile.sex">
              <mat-option value="male">Maschio</mat-option>
              <mat-option value="female">Femmina</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Livello attività</mat-label>
            <mat-select [(ngModel)]="profile.activityLevel">
              <mat-option value="sedentary">Sedentario</mat-option>
              <mat-option value="light">Leggero</mat-option>
              <mat-option value="moderate">Moderato</mat-option>
              <mat-option value="active">Attivo</mat-option>
              <mat-option value="very_active">Molto attivo</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Obiettivo</mat-label>
            <mat-select [(ngModel)]="profile.goal">
              <mat-option value="cut">Dimagrimento</mat-option>
              <mat-option value="maintain">Mantenimento</mat-option>
              <mat-option value="bulk">Massa</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Target kcal</mat-label>
            <input matInput type="number" [(ngModel)]="profile.targetKcal">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Target proteine (g)</mat-label>
            <input matInput type="number" [(ngModel)]="profile.targetProteinG">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Target carboidrati (g)</mat-label>
            <input matInput type="number" [(ngModel)]="profile.targetCarbsG">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Target grassi (g)</mat-label>
            <input matInput type="number" [(ngModel)]="profile.targetFatG">
          </mat-form-field>
        </div>
      </mat-card-content>
      <mat-card-actions>
        <button mat-raised-button color="primary" (click)="saveProfile()" [disabled]="!isValid() || !isDirty || saving">
          {{ saving ? 'Salvataggio...' : 'Salva' }}
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    :host { display: block; }
    h2 { color: var(--gf-text-primary); font-weight: 700; }
    .profile-card { max-width: 700px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  `]
})
export class ProfileComponent implements OnInit {
  profile: any = {};
  originalProfile: string = '';
  saving = false;

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.api.get<any>('/api/profile').subscribe(p => {
      this.profile = p || {};
      this.originalProfile = JSON.stringify(this.profile);
    });
  }

  get isDirty(): boolean {
    return JSON.stringify(this.profile) !== this.originalProfile;
  }

  saveProfile(): void {
    this.saving = true;
    this.api.put<any>('/api/profile', this.profile).subscribe({
      next: () => {
        this.originalProfile = JSON.stringify(this.profile);
        this.saving = false;
        this.snackBar.open('Profilo salvato!', 'OK', { duration: 3000 });
      },
      error: () => {
        this.saving = false;
        this.snackBar.open('Errore nel salvataggio', 'OK', { duration: 3000 });
      }
    });
  }

  isValid(): boolean {
    const p = this.profile;
    if (p.age != null && (p.age < 1 || p.age > 120)) return false;
    if (p.heightCm != null && (p.heightCm < 50 || p.heightCm > 300)) return false;
    if (p.weightKg != null && (p.weightKg < 20 || p.weightKg > 500)) return false;
    if (p.targetKcal != null && p.targetKcal < 500) return false;
    return true;
  }
}
