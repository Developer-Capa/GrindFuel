import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-preferences',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatChipsModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  template: `
    <h2>Preferenze</h2>

    <mat-card class="add-card">
      <mat-card-content>
        <div class="add-form">
          <mat-form-field appearance="outline" class="flex-grow">
            <mat-label>Nuova preferenza</mat-label>
            <input matInput [(ngModel)]="newText" placeholder="Es. Non mi piace il tonno con la maionese">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Categoria</mat-label>
            <mat-select [(ngModel)]="newCategory">
              <mat-option value="dislike">Non mi piace</mat-option>
              <mat-option value="intolerance">Intolleranza</mat-option>
              <mat-option value="preference">Preferenza</mat-option>
              <mat-option value="combination">Combinazione</mat-option>
            </mat-select>
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="addPreference()">Aggiungi</button>
        </div>
      </mat-card-content>
    </mat-card>

    <mat-chip-set class="chip-list">
      <mat-chip *ngFor="let pref of preferences" [removable]="true" (removed)="removePreference(pref.id)">
        [{{ pref.category }}] {{ pref.preferenceText }}
        <mat-icon matChipRemove>cancel</mat-icon>
      </mat-chip>
    </mat-chip-set>
  `,
  styles: [`
    :host { display: block; }
    h2 { color: var(--gf-text-primary); font-weight: 700; }
    .add-card { margin-bottom: 16px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .add-form { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .flex-grow { flex: 1; min-width: 250px; }
    .chip-list { margin-top: 16px; }
  `]
})
export class PreferencesComponent implements OnInit {
  preferences: any[] = [];
  newText = '';
  newCategory = 'dislike';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadPreferences();
  }

  loadPreferences(): void {
    this.api.get<any[]>('/api/preferences').subscribe(p => this.preferences = p);
  }

  addPreference(): void {
    if (!this.newText.trim()) return;
    this.api.post('/api/preferences', { preferenceText: this.newText, category: this.newCategory })
      .subscribe(() => {
        this.newText = '';
        this.loadPreferences();
      });
  }

  removePreference(id: string): void {
    this.api.delete(`/api/preferences/${id}`).subscribe(() => this.loadPreferences());
  }
}
