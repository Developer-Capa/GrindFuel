import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';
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
  kcal100g?: number;
  protein100g?: number;
  carbs100g?: number;
  fat100g?: number;
}

interface MealLog {
  id: string;
  date: string;
  mealType: string;
  foodId: string;
  foodName: string;
  grams: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  rawInput: string;
  aiParsed: boolean;
}

@Component({
  selector: 'app-diary',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, MatListModule, MatSnackBarModule,
    MatDatepickerModule, MatNativeDateModule, MatChipsModule, MatDividerModule, MatSelectModule
  ],
  template: `
    <h2>Diario Alimentare</h2>

    <!-- Selettore data -->
    <div class="date-selector">
      <button mat-icon-button (click)="changeDate(-1)"><mat-icon>chevron_left</mat-icon></button>
      <span class="date-label">{{ selectedDate.toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'}) }}</span>
      <button mat-icon-button (click)="changeDate(1)" [disabled]="isToday()"><mat-icon>chevron_right</mat-icon></button>
    </div>

    <!-- Sommario giorno -->
    <mat-card class="summary-card" *ngIf="meals.length > 0">
      <mat-card-content>
        <div class="summary-grid">
          <div class="summary-item">
            <span class="summary-value">{{ totalKcal | number:'1.0-0' }}</span>
            <span class="summary-label">kcal</span>
          </div>
          <div class="summary-item">
            <span class="summary-value">{{ totalProtein | number:'1.0-0' }}g</span>
            <span class="summary-label">Proteine</span>
          </div>
          <div class="summary-item">
            <span class="summary-value">{{ totalCarbs | number:'1.0-0' }}g</span>
            <span class="summary-label">Carboidrati</span>
          </div>
          <div class="summary-item">
            <span class="summary-value">{{ totalFat | number:'1.0-0' }}g</span>
            <span class="summary-label">Grassi</span>
          </div>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Input AI -->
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
          <div *ngFor="let item of parsedItems" class="parsed-item">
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
          <div class="actions">
            <mat-form-field appearance="outline" class="meal-type-field">
              <mat-label>Tipo pasto</mat-label>
              <mat-select [(ngModel)]="selectedMealType">
                <mat-option value="breakfast">🌅 Colazione</mat-option>
                <mat-option value="lunch">☀️ Pranzo</mat-option>
                <mat-option value="dinner">🌙 Cena</mat-option>
                <mat-option value="snack">🍎 Snack</mat-option>
              </mat-select>
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="confirmMeal()" [disabled]="saving">
              <mat-icon>check</mat-icon> Conferma e salva
            </button>
            <button mat-button (click)="clearResults()">Annulla</button>
          </div>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Lista pasti registrati -->
    <div *ngIf="meals.length > 0" class="meals-section">
      <h3>Pasti registrati</h3>

      <div *ngFor="let type of mealTypes">
        <div *ngIf="getMealsByType(type).length > 0">
          <mat-chip-set><mat-chip>{{ getMealTypeLabel(type) }}</mat-chip></mat-chip-set>

          <mat-card *ngFor="let meal of getMealsByType(type)" class="meal-card">
            <mat-card-content class="meal-content">
              <div class="meal-info">
                <strong>{{ meal.foodName }}</strong>
                <span class="meal-macros">
                  {{ meal.grams }}g — {{ meal.kcal | number:'1.0-0' }} kcal
                  (P:{{ meal.proteinG | number:'1.0-0' }} C:{{ meal.carbsG | number:'1.0-0' }} F:{{ meal.fatG | number:'1.0-0' }})
                </span>
              </div>
              <button mat-icon-button color="warn" (click)="deleteMeal(meal.id)">
                <mat-icon>delete</mat-icon>
              </button>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>

    <p *ngIf="meals.length === 0 && parsedItems.length === 0 && !loading" class="empty">
      Nessun pasto registrato per oggi. Usa il campo sopra per aggiungere!
    </p>
  `,
  styles: [`
    :host { display: block; max-width: 800px; }
    .date-selector { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
    .date-label { font-size: 1.1em; font-weight: 500; text-transform: capitalize; }
    .summary-card { margin-bottom: 16px; background: #e8f5e9; }
    .summary-grid { display: flex; justify-content: space-around; text-align: center; }
    .summary-item { display: flex; flex-direction: column; }
    .summary-value { font-size: 1.4em; font-weight: 600; }
    .summary-label { font-size: 0.8em; color: #666; }
    .chat-card { margin-bottom: 24px; }
    .full-width { width: 100%; }
    .results { margin-top: 16px; }
    .parsed-item { padding: 12px 0; border-bottom: 1px solid #eee; }
    .item-header { margin-bottom: 8px; }
    .item-edit { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .grams-field { width: 100px; }
    .macros { font-size: 0.9em; color: #555; }
    .estimated { color: orange; font-style: italic; font-size: 0.85em; margin-left: 8px; }
    .actions { margin-top: 16px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .meal-type-field { width: 160px; }
    .meal-type-selector { display: flex; gap: 8px; margin: 12px 0; flex-wrap: wrap; }
    .meals-section { margin-top: 24px; }
    .meal-type-group { margin-bottom: 16px; }
    .meal-type-label { font-weight: 500; margin-bottom: 8px; font-size: 1.05em; }
    .meal-card { margin-bottom: 8px; }
    .meal-content { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; }
    .meal-info { display: flex; flex-direction: column; flex: 1; }
    .meal-macros { font-size: 0.85em; color: #666; margin-top: 2px; }
    .empty { color: #999; font-style: italic; margin-top: 24px; }
  `]
})
export class DiaryComponent implements OnInit {
  inputText = '';
  loading = false;
  saving = false;
  parsedItems: ParsedItem[] = [];
  meals: MealLog[] = [];
  selectedDate = new Date();
  selectedMealType = 'lunch';
  mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  get totalKcal(): number { return this.meals.reduce((s, m) => s + m.kcal, 0); }
  get totalProtein(): number { return this.meals.reduce((s, m) => s + m.proteinG, 0); }
  get totalCarbs(): number { return this.meals.reduce((s, m) => s + m.carbsG, 0); }
  get totalFat(): number { return this.meals.reduce((s, m) => s + m.fatG, 0); }

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadMeals();
  }

  loadMeals(): void {
    const dateStr = this.formatDate(this.selectedDate);
    this.api.get<MealLog[]>('/api/meals', { date: dateStr }).subscribe({
      next: meals => this.meals = meals || [],
      error: () => this.meals = []
    });
  }

  changeDate(delta: number): void {
    this.selectedDate = new Date(this.selectedDate.getTime() + delta * 86400000);
    this.loadMeals();
  }

  isToday(): boolean {
    const today = new Date();
    return this.selectedDate.toDateString() === today.toDateString();
  }

  getMealsByType(type: string): MealLog[] {
    return this.meals.filter(m => m.mealType === type);
  }

  getMealTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      breakfast: '🌅 Colazione', lunch: '☀️ Pranzo',
      dinner: '🌙 Cena', snack: '🍎 Snack'
    };
    return labels[type] || type;
  }

  parseMeal(): void {
    if (!this.inputText.trim()) return;
    this.loading = true;
    this.parsedItems = [];

    this.api.post<any>('/api/meals/parse', { text: this.inputText }).subscribe({
      next: res => {
        this.parsedItems = (res.parsedItems || []).map((item: any) => ({
          ...item,
          kcal100g: item.grams > 0 ? (item.kcal / item.grams) * 100 : 0,
          protein100g: item.grams > 0 ? (item.proteinG / item.grams) * 100 : 0,
          carbs100g: item.grams > 0 ? (item.carbsG / item.grams) * 100 : 0,
          fat100g: item.grams > 0 ? (item.fatG / item.grams) * 100 : 0,
        }));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Errore nel parsing AI. Riprova tra qualche secondo.', 'OK', { duration: 4000 });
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
    const dateStr = this.formatDate(this.selectedDate);
    const itemsToSave = this.parsedItems.filter(i => i.foodId);

    if (itemsToSave.length === 0) {
      this.snackBar.open('Nessun alimento riconosciuto da salvare', 'OK', { duration: 3000 });
      this.saving = false;
      return;
    }

    let completed = 0;
    for (const item of itemsToSave) {
      this.api.post('/api/meals', {
        date: dateStr,
        mealType: this.selectedMealType,
        foodId: item.foodId,
        grams: item.grams
      }).subscribe({
        next: () => {
          completed++;
          if (completed === itemsToSave.length) {
            this.snackBar.open(`${completed} alimenti salvati!`, '🎉', { duration: 3000 });
            this.clearResults();
            this.saving = false;
            this.loadMeals();
          }
        },
        error: () => {
          this.snackBar.open('Errore nel salvataggio', 'OK', { duration: 3000 });
          this.saving = false;
        }
      });
    }
  }

  deleteMeal(mealId: string): void {
    this.api.delete(`/api/meals/${mealId}`).subscribe({
      next: () => {
        this.snackBar.open('Pasto eliminato', 'OK', { duration: 2000 });
        this.loadMeals();
      },
      error: () => this.snackBar.open('Errore nell\'eliminazione', 'OK', { duration: 3000 })
    });
  }

  clearResults(): void {
    this.parsedItems = [];
    this.inputText = '';
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
