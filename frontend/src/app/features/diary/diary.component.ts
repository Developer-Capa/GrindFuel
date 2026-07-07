import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';

interface ParsedItem {
  foodName: string;
  grams: number;
  estimated: boolean;
  notes: string | null;
  foodId: string | null;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  source: string;
  // Per ricalcolo client-side
  kcal100g?: number;
  protein100g?: number;
  carbs100g?: number;
  fat100g?: number;
}

@Component({
  selector: 'app-diary',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatListModule, MatSnackBarModule],
  template: `
    <h2>Diario Alimentare</h2>

    <mat-card class="chat-card">
      <mat-card-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Cosa hai mangiato?</mat-label>
          <input matInput [(ngModel)]="inputText" (keyup.enter)="parseMeal()"
                 placeholder="Es. 80g di pasta al pomodoro e un'insalata">
          <button mat-icon-button matSuffix (click)="parseMeal()" [disabled]="loading">
            <mat-icon>send</mat-icon>
          </button>
        </mat-form-field>

        <mat-spinner *ngIf="loading" diameter="32"></mat-spinner>

        <div *ngIf="parsedItems.length > 0" class="results">
          <h3>Risultato AI</h3>

          <div *ngFor="let item of parsedItems; let i = index" class="parsed-item">
            <div class="item-header">
              <strong>{{ item.foodName }}</strong>
              <span *ngIf="item.estimated" class="estimated">(stimato)</span>
            </div>
            <div class="item-edit">
              <mat-form-field appearance="outline" class="grams-field">
                <mat-label>Grammi</mat-label>
                <input matInput type="number" [(ngModel)]="item.grams"
                       (ngModelChange)="recalculate(item)" min="1">
              </mat-form-field>
              <span class="macros">
                {{ item.kcal | number:'1.0-0' }} kcal |
                P: {{ item.proteinG | number:'1.0-0' }}g |
                C: {{ item.carbsG | number:'1.0-0' }}g |
                F: {{ item.fatG | number:'1.0-0' }}g
              </span>
            </div>
          </div>

          <div class="total">
            <strong>Totale: {{ totalKcal | number:'1.0-0' }} kcal</strong>
            (P: {{ totalProtein | number:'1.0-0' }}g |
             C: {{ totalCarbs | number:'1.0-0' }}g |
             F: {{ totalFat | number:'1.0-0' }}g)
          </div>

          <div class="actions">
            <button mat-raised-button color="primary" (click)="confirmMeal()" [disabled]="saving">
              <mat-icon>check</mat-icon> Conferma e salva
            </button>
            <button mat-button (click)="clearResults()">Annulla</button>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-card { max-width: 700px; }
    .full-width { width: 100%; }
    .results { margin-top: 16px; }
    .parsed-item { padding: 12px 0; border-bottom: 1px solid #eee; }
    .item-header { margin-bottom: 8px; }
    .item-edit { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .grams-field { width: 100px; }
    .macros { font-size: 0.9em; color: #555; }
    .estimated { color: orange; font-style: italic; font-size: 0.85em; margin-left: 8px; }
    .total { margin-top: 16px; padding: 12px; background: #f5f5f5; border-radius: 8px; }
    .actions { margin-top: 16px; display: flex; gap: 12px; }
  `]
})
export class DiaryComponent {
  inputText = '';
  loading = false;
  saving = false;
  parsedItems: ParsedItem[] = [];

  get totalKcal(): number { return this.parsedItems.reduce((s, i) => s + (i.kcal || 0), 0); }
  get totalProtein(): number { return this.parsedItems.reduce((s, i) => s + (i.proteinG || 0), 0); }
  get totalCarbs(): number { return this.parsedItems.reduce((s, i) => s + (i.carbsG || 0), 0); }
  get totalFat(): number { return this.parsedItems.reduce((s, i) => s + (i.fatG || 0), 0); }

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  parseMeal(): void {
    if (!this.inputText.trim()) return;
    this.loading = true;
    this.parsedItems = [];

    this.api.post<any>('/api/meals/parse', { text: this.inputText }).subscribe({
      next: res => {
        this.parsedItems = (res.parsedItems || []).map((item: any) => ({
          ...item,
          // Salvare valori per 100g per ricalcolo client-side
          kcal100g: item.grams > 0 ? (item.kcal / item.grams) * 100 : 0,
          protein100g: item.grams > 0 ? (item.proteinG / item.grams) * 100 : 0,
          carbs100g: item.grams > 0 ? (item.carbsG / item.grams) * 100 : 0,
          fat100g: item.grams > 0 ? (item.fatG / item.grams) * 100 : 0,
        }));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Errore nel parsing AI. Riprova.', 'OK', { duration: 4000 });
      }
    });
  }

  recalculate(item: ParsedItem): void {
    if (!item.grams || item.grams <= 0) return;
    const factor = item.grams / 100;
    item.kcal = Math.round((item.kcal100g || 0) * factor * 10) / 10;
    item.proteinG = Math.round((item.protein100g || 0) * factor * 10) / 10;
    item.carbsG = Math.round((item.carbs100g || 0) * factor * 10) / 10;
    item.fatG = Math.round((item.fat100g || 0) * factor * 10) / 10;
  }

  confirmMeal(): void {
    this.saving = true;
    const today = new Date().toISOString().split('T')[0];
    let completed = 0;
    const total = this.parsedItems.filter(i => i.foodId).length;

    if (total === 0) {
      this.snackBar.open('Nessun alimento riconosciuto da salvare', 'OK', { duration: 3000 });
      this.saving = false;
      return;
    }

    for (const item of this.parsedItems) {
      if (!item.foodId) continue;

      this.api.post('/api/meals', {
        date: today,
        mealType: 'snack', // TODO: selettore meal type
        foodId: item.foodId,
        grams: item.grams
      }).subscribe({
        next: () => {
          completed++;
          if (completed === total) {
            this.snackBar.open(`${total} alimenti salvati!`, '🎉', { duration: 3000 });
            this.clearResults();
            this.saving = false;
          }
        },
        error: () => {
          this.snackBar.open('Errore nel salvataggio', 'OK', { duration: 3000 });
          this.saving = false;
        }
      });
    }
  }

  clearResults(): void {
    this.parsedItems = [];
    this.inputText = '';
  }
}
