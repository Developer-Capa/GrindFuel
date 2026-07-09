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
  foodSource: string;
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
    MatDatepickerModule, MatNativeDateModule, MatChipsModule, MatDividerModule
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
          <mat-label>Cosa hai mangiato? (frase libera)</mat-label>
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
              <button mat-icon-button color="warn" (click)="removeParsedItem(i)" class="remove-parsed-btn">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <div class="item-edit">
              <div class="food-search-container parsed-food-search">
                <input class="inline-input food-input"
                       [value]="item.foodName"
                       (input)="searchFoodForParsed($event, i)"
                       (focus)="searchFoodForParsed($event, i)"
                       placeholder="Cambia alimento...">
                <div class="food-dropdown" *ngIf="parsedSearchIndex === i && parsedFoodResults.length > 0">
                  <div *ngFor="let f of parsedFoodResults" class="food-option"
                       (click)="selectFoodForParsed(f, i)">
                    <span class="food-option-name">
                      {{ f.name }}
                      <span *ngIf="f.source === 'user'" class="custom-badge">✏️</span>
                    </span>
                    <small>({{ f.kcal100g }} kcal/100g)</small>
                  </div>
                </div>
              </div>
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
            <div class="meal-type-selector">
              <button *ngFor="let type of mealTypes" mat-stroked-button
                      [color]="selectedMealType === type ? 'primary' : ''"
                      (click)="selectedMealType = type">
                {{ getMealTypeLabel(type) }}
              </button>
            </div>
            <button mat-raised-button color="primary" (click)="confirmMeal()" [disabled]="saving">
              <mat-icon>check</mat-icon> Conferma e salva
            </button>
            <button mat-button (click)="clearResults()">Annulla</button>
          </div>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Aggiunta manuale singolo cibo -->
    <mat-card class="manual-add-card">
      <mat-card-content>
        <h4>➕ Aggiungi cibo manualmente</h4>
        <div class="manual-add-row">
          <div class="food-search-container manual-search">
            <input class="inline-input food-input"
                   [(ngModel)]="manualFoodSearch"
                   (input)="searchFoodManual(manualFoodSearch)"
                   (focus)="searchFoodManual(manualFoodSearch)"
                   placeholder="Cerca un alimento...">
            <div class="food-dropdown" *ngIf="manualFoodResults.length > 0">
              <div *ngFor="let f of manualFoodResults" class="food-option"
                   (click)="selectManualFood(f)">
                <span class="food-option-name">
                  {{ f.name }}
                  <span *ngIf="f.source === 'user'" class="custom-badge">✏️</span>
                </span>
                <small>({{ f.kcal100g }} kcal/100g)</small>
              </div>
            </div>
          </div>
          <mat-form-field appearance="outline" class="grams-field" *ngIf="manualSelectedFood">
            <mat-label>Grammi</mat-label>
            <input matInput type="number" [(ngModel)]="manualGrams" min="1">
          </mat-form-field>
          <div *ngIf="manualSelectedFood" class="manual-type-select">
            <select [(ngModel)]="manualMealType" class="inline-select">
              <option *ngFor="let type of mealTypes" [value]="type">{{ getMealTypeLabel(type) }}</option>
            </select>
          </div>
          <button mat-raised-button color="primary" *ngIf="manualSelectedFood"
                  (click)="addManualMeal()" [disabled]="!manualGrams || manualGrams <= 0">
            <mat-icon>add</mat-icon> Aggiungi
          </button>
        </div>
        <div *ngIf="manualSelectedFood" class="manual-preview">
          <small>{{ manualSelectedFood.name }} — {{ manualGrams }}g →
            {{ (manualSelectedFood.kcal100g * manualGrams / 100) | number:'1.0-0' }} kcal |
            P: {{ (manualSelectedFood.protein100g * manualGrams / 100) | number:'1.0-0' }}g |
            C: {{ (manualSelectedFood.carbs100g * manualGrams / 100) | number:'1.0-0' }}g |
            F: {{ (manualSelectedFood.fat100g * manualGrams / 100) | number:'1.0-0' }}g
          </small>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Tabella pasti registrati — stile spreadsheet -->
    <div *ngIf="meals.length > 0" class="meals-section">
      <h3>Pasti registrati</h3>

      <!-- Bottone crea cibo custom -->
      <button mat-stroked-button color="accent" (click)="showCustomFoodForm = !showCustomFoodForm" class="custom-food-btn">
        <mat-icon>add_circle_outline</mat-icon> Crea cibo personalizzato
      </button>

      <!-- Form cibo custom -->
      <mat-card *ngIf="showCustomFoodForm" class="custom-food-card">
        <mat-card-content>
          <h4>✏️ Nuovo cibo personalizzato <small>(valori per 100g)</small></h4>
          <div class="custom-food-form">
            <mat-form-field appearance="outline" class="custom-field name-field">
              <mat-label>Nome</mat-label>
              <input matInput [(ngModel)]="customFood.name" placeholder="Es. Trota alla griglia">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Kcal</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.kcal100g" min="0">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Proteine (g)</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.protein100g" min="0">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Carboidrati (g)</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.carbs100g" min="0">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Grassi (g)</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.fat100g" min="0">
            </mat-form-field>
          </div>
          <div class="custom-food-actions">
            <button mat-raised-button color="primary" (click)="createCustomFood()" [disabled]="!customFood.name">
              <mat-icon>save</mat-icon> Salva
            </button>
            <button mat-button (click)="showCustomFoodForm = false">Annulla</button>
          </div>
        </mat-card-content>
      </mat-card>

      <div class="table-container">
        <table class="meal-table">
          <thead>
            <tr>
              <th class="col-type">Pasto</th>
              <th class="col-food">Alimento</th>
              <th class="col-grams">Grammi</th>
              <th class="col-kcal">Kcal</th>
              <th class="col-macro">Prot</th>
              <th class="col-macro">Carb</th>
              <th class="col-macro">Grassi</th>
              <th class="col-actions"></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let meal of meals" class="meal-row" [class.editing]="editingId === meal.id">
              <!-- Tipo pasto -->
              <td class="col-type">
                <select *ngIf="editingId === meal.id"
                        [(ngModel)]="editData.mealType"
                        (change)="saveEdit(meal)"
                        class="inline-select">
                  <option *ngFor="let type of mealTypes" [value]="type">{{ getMealTypeLabel(type) }}</option>
                </select>
                <span *ngIf="editingId !== meal.id" class="type-chip" (click)="startEdit(meal)">
                  {{ getMealTypeEmoji(meal.mealType) }}
                </span>
              </td>

              <!-- Alimento (cliccabile per cercare) -->
              <td class="col-food">
                <div *ngIf="editingId === meal.id" class="food-search-container">
                  <input class="inline-input food-input"
                         [(ngModel)]="editData.foodSearch"
                         (input)="searchFood(editData.foodSearch)"
                         (focus)="searchFood(editData.foodSearch)"
                         placeholder="Cerca alimento...">
                  <div class="food-dropdown" *ngIf="foodResults.length > 0">
                    <div *ngFor="let f of foodResults" class="food-option"
                         (click)="selectFood(f, meal)">
                      <span class="food-option-name">
                        {{ f.name }}
                        <span *ngIf="f.source === 'user'" class="custom-badge">✏️</span>
                      </span>
                      <small>({{ f.kcal100g }} kcal/100g)</small>
                    </div>
                  </div>
                </div>
                <span *ngIf="editingId !== meal.id" class="food-name" (click)="startEdit(meal)">
                  {{ meal.foodName }}
                  <span *ngIf="meal.foodSource === 'user'" class="custom-badge" title="Cibo personalizzato">✏️</span>
                </span>
              </td>

              <!-- Grammi -->
              <td class="col-grams">
                <input *ngIf="editingId === meal.id"
                       type="number" class="inline-input grams-input"
                       [(ngModel)]="editData.grams"
                       (change)="saveEdit(meal)"
                       (keyup.enter)="saveEdit(meal)"
                       min="1">
                <span *ngIf="editingId !== meal.id" (click)="startEdit(meal)" class="editable">
                  {{ meal.grams | number:'1.0-0' }}
                </span>
              </td>

              <!-- Macro (calcolati, non editabili) -->
              <td class="col-kcal">{{ meal.kcal | number:'1.0-0' }}</td>
              <td class="col-macro">{{ meal.proteinG | number:'1.0-0' }}</td>
              <td class="col-macro">{{ meal.carbsG | number:'1.0-0' }}</td>
              <td class="col-macro">{{ meal.fatG | number:'1.0-0' }}</td>

              <!-- Azioni -->
              <td class="col-actions">
                <button mat-icon-button *ngIf="editingId === meal.id" (click)="cancelEdit()" color="primary">
                  <mat-icon>close</mat-icon>
                </button>
                <button mat-icon-button *ngIf="editingId !== meal.id" color="warn" (click)="deleteMeal(meal.id)">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td></td>
              <td><strong>TOTALE</strong></td>
              <td></td>
              <td><strong>{{ totalKcal | number:'1.0-0' }}</strong></td>
              <td><strong>{{ totalProtein | number:'1.0-0' }}</strong></td>
              <td><strong>{{ totalCarbs | number:'1.0-0' }}</strong></td>
              <td><strong>{{ totalFat | number:'1.0-0' }}</strong></td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <p *ngIf="meals.length === 0 && parsedItems.length === 0 && !loading" class="empty">
      Nessun pasto registrato per oggi. Usa il campo sopra per aggiungere!
    </p>

    <!-- Bottone crea cibo custom (visibile anche senza pasti) -->
    <div *ngIf="meals.length === 0">
      <button mat-stroked-button color="accent" (click)="showCustomFoodForm = !showCustomFoodForm" class="custom-food-btn">
        <mat-icon>add_circle_outline</mat-icon> Crea cibo personalizzato
      </button>

      <mat-card *ngIf="showCustomFoodForm" class="custom-food-card">
        <mat-card-content>
          <h4>✏️ Nuovo cibo personalizzato <small>(valori per 100g)</small></h4>
          <div class="custom-food-form">
            <mat-form-field appearance="outline" class="custom-field name-field">
              <mat-label>Nome</mat-label>
              <input matInput [(ngModel)]="customFood.name" placeholder="Es. Trota alla griglia">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Kcal</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.kcal100g" min="0">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Proteine (g)</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.protein100g" min="0">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Carboidrati (g)</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.carbs100g" min="0">
            </mat-form-field>
            <mat-form-field appearance="outline" class="custom-field">
              <mat-label>Grassi (g)</mat-label>
              <input matInput type="number" [(ngModel)]="customFood.fat100g" min="0">
            </mat-form-field>
          </div>
          <div class="custom-food-actions">
            <button mat-raised-button color="primary" (click)="createCustomFood()" [disabled]="!customFood.name">
              <mat-icon>save</mat-icon> Salva
            </button>
            <button mat-button (click)="showCustomFoodForm = false">Annulla</button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; }
    h2 { color: var(--gf-text-primary); font-weight: 700; }
    h3 { color: var(--gf-text-primary); font-weight: 600; }
    .date-selector { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
    .date-label { font-size: 1.1em; font-weight: 500; text-transform: capitalize; color: var(--gf-text-primary); }
    .summary-card { margin-bottom: 16px; background: var(--gf-accent-glow); border: 1px solid var(--gf-accent); border-radius: var(--gf-radius-sm); }
    .summary-grid { display: flex; justify-content: space-around; text-align: center; }
    .summary-item { display: flex; flex-direction: column; }
    .summary-value { font-size: 1.4em; font-weight: 700; color: var(--gf-text-primary); }
    .summary-label { font-size: 0.8em; color: var(--gf-text-secondary); }
    .chat-card { margin-bottom: 24px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .full-width { width: 100%; }
    .results { margin-top: 16px; }
    .parsed-item { padding: 12px 0; border-bottom: 1px solid var(--gf-border); }
    .item-edit { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .grams-field { width: 100px; }
    .macros { font-size: 0.9em; color: var(--gf-text-secondary); }
    .estimated { color: #FBBF24; font-style: italic; font-size: 0.85em; margin-left: 8px; }
    .actions { margin-top: 16px; display: flex; flex-direction: column; gap: 12px; }
    .meal-type-selector { display: flex; gap: 8px; margin: 12px 0; flex-wrap: wrap; }
    .meals-section { margin-top: 24px; }
    .empty { color: var(--gf-text-muted); font-style: italic; margin-top: 24px; }

    /* Tabella stile spreadsheet dark */
    .table-container { overflow-x: auto; }
    .meal-table {
      width: 100%; border-collapse: collapse; font-size: 0.9em;
      border: 1px solid var(--gf-border); border-radius: var(--gf-radius-xs);
    }
    .meal-table th {
      background: var(--gf-bg-surface); padding: 10px 12px; text-align: left;
      font-weight: 600; font-size: 0.85em; color: var(--gf-text-secondary);
      border-bottom: 2px solid var(--gf-border);
    }
    .meal-table td {
      padding: 8px 12px; border-bottom: 1px solid var(--gf-border-light);
      vertical-align: middle; color: var(--gf-text-primary);
    }
    .meal-row:hover { background: var(--gf-bg-surface-hover); }
    .meal-row.editing { background: var(--gf-accent-glow); }
    .total-row td { border-top: 2px solid var(--gf-border); padding: 10px 12px; background: var(--gf-bg-surface); }

    .col-type { width: 90px; }
    .col-food { min-width: 180px; }
    .col-grams { width: 80px; text-align: right; }
    .col-kcal { width: 65px; text-align: right; }
    .col-macro { width: 55px; text-align: right; }
    .col-actions { width: 48px; text-align: center; }

    .type-chip { cursor: pointer; font-size: 1.2em; }
    .food-name { cursor: pointer; color: var(--gf-text-primary); }
    .food-name:hover, .editable:hover { background: var(--gf-accent-glow); border-radius: 2px; padding: 2px 4px; }
    .editable { cursor: pointer; }

    /* Inline editing dark */
    .inline-input {
      border: 1px solid var(--gf-accent); border-radius: 4px; padding: 4px 8px;
      font-size: 0.9em; outline: none; background: var(--gf-bg-surface); color: var(--gf-text-primary);
    }
    .inline-input:focus { border-color: var(--gf-accent); box-shadow: 0 0 0 2px var(--gf-accent-glow); }
    .grams-input { width: 70px; text-align: right; }
    .food-input { width: 100%; min-width: 150px; }
    .inline-select {
      border: 1px solid var(--gf-accent); border-radius: 4px; padding: 4px 6px;
      font-size: 0.85em; background: var(--gf-bg-surface); color: var(--gf-text-primary); cursor: pointer;
    }

    /* Food search dropdown dark */
    .food-search-container { position: relative; }
    .food-dropdown {
      position: absolute; top: 100%; left: 0; right: 0;
      background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-xs);
      box-shadow: var(--gf-shadow); z-index: 100;
      max-height: 200px; overflow-y: auto;
    }
    .food-option {
      padding: 8px 12px; cursor: pointer; border-bottom: 1px solid var(--gf-border-light);
      display: flex; justify-content: space-between; align-items: center; color: var(--gf-text-primary);
    }
    .food-option:hover { background: var(--gf-accent-glow); }
    .food-option-name { display: inline-flex; align-items: center; }
    .food-option small { color: var(--gf-text-muted); margin-left: 8px; }

    /* Custom food dark */
    .custom-food-btn { margin-bottom: 16px; }
    .custom-food-card { margin-bottom: 16px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .custom-food-card h4 { margin-bottom: 12px; color: var(--gf-text-primary); }
    .custom-food-card h4 small { font-weight: 400; color: var(--gf-text-muted); }
    .custom-food-form { display: flex; flex-wrap: wrap; gap: 12px; }
    .custom-field { flex: 1; min-width: 100px; }
    .name-field { min-width: 200px; flex: 2; }
    .custom-food-actions { margin-top: 12px; display: flex; gap: 8px; }
    .custom-badge { font-size: 0.85em; vertical-align: middle; margin-left: 4px; }

    /* Manual add dark */
    .manual-add-card { margin-bottom: 24px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .manual-add-card h4 { margin-bottom: 12px; color: var(--gf-text-primary); }
    .manual-add-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .manual-search { flex: 1; min-width: 200px; }
    .manual-type-select { display: inline-block; }
    .manual-preview { margin-top: 8px; color: var(--gf-text-secondary); }

    /* Parsed item remove */
    .remove-parsed-btn { float: right; }
    .parsed-food-search { flex: 1; min-width: 150px; }
    .item-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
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

  // Inline editing
  editingId: string | null = null;
  editData = { foodId: '', foodSearch: '', mealType: '', grams: 0 };
  foodResults: any[] = [];
  private searchTimeout: any = null;

  // Custom food
  showCustomFoodForm = false;
  customFood = { name: '', kcal100g: 0, protein100g: 0, carbs100g: 0, fat100g: 0 };

  // Manual add
  manualFoodSearch = '';
  manualFoodResults: any[] = [];
  manualSelectedFood: any = null;
  manualGrams = 100;
  manualMealType = 'lunch';
  private manualSearchTimeout: any = null;

  // Parsed food change
  parsedSearchIndex = -1;
  parsedFoodResults: any[] = [];
  private parsedSearchTimeout: any = null;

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

  getMealTypeEmoji(type: string): string {
    const emojis: Record<string, string> = {
      breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎'
    };
    return emojis[type] || '🍽️';
  }

  // --- Inline Editing ---

  startEdit(meal: MealLog): void {
    this.editingId = meal.id;
    this.editData = {
      foodId: meal.foodId,
      foodSearch: meal.foodName,
      mealType: meal.mealType,
      grams: meal.grams
    };
    this.foodResults = [];
  }

  cancelEdit(): void {
    this.editingId = null;
    this.foodResults = [];
  }

  searchFood(query: string): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    if (!query || query.length < 2) {
      this.foodResults = [];
      return;
    }
    this.searchTimeout = setTimeout(() => {
      this.api.get<any[]>('/api/foods/search', { q: query }).subscribe({
        next: results => this.foodResults = results || [],
        error: () => this.foodResults = []
      });
    }, 300);
  }

  selectFood(food: any, meal: MealLog): void {
    this.editData.foodId = food.id;
    this.editData.foodSearch = food.name;
    this.foodResults = [];
    this.saveEdit(meal);
  }

  saveEdit(meal: MealLog): void {
    if (!this.editData.foodId || !this.editData.grams || this.editData.grams <= 0) return;

    this.api.put<MealLog>(`/api/meals/${meal.id}`, {
      foodId: this.editData.foodId,
      mealType: this.editData.mealType,
      grams: this.editData.grams
    }).subscribe({
      next: updated => {
        const idx = this.meals.findIndex(m => m.id === meal.id);
        if (idx >= 0) this.meals[idx] = updated;
        this.editingId = null;
        this.foodResults = [];
        this.snackBar.open('Pasto aggiornato', '✓', { duration: 2000 });
      },
      error: () => this.snackBar.open('Errore nell\'aggiornamento', 'OK', { duration: 3000 })
    });
  }

  // --- Custom Food ---

  createCustomFood(): void {
    if (!this.customFood.name.trim()) return;
    this.api.post<any>('/api/foods', {
      name: this.customFood.name,
      barcode: null,
      kcal100g: this.customFood.kcal100g,
      protein100g: this.customFood.protein100g,
      carbs100g: this.customFood.carbs100g,
      fat100g: this.customFood.fat100g,
      fiber100g: null
    }).subscribe({
      next: () => {
        this.snackBar.open(`"${this.customFood.name}" creato! ✏️ Ora lo trovi nella ricerca.`, '✓', { duration: 3000 });
        this.customFood = { name: '', kcal100g: 0, protein100g: 0, carbs100g: 0, fat100g: 0 };
        this.showCustomFoodForm = false;
      },
      error: () => this.snackBar.open('Errore nella creazione del cibo', 'OK', { duration: 3000 })
    });
  }

  // --- Manual Add ---

  searchFoodManual(query: string): void {
    if (this.manualSearchTimeout) clearTimeout(this.manualSearchTimeout);
    if (!query || query.length < 2) { this.manualFoodResults = []; return; }
    this.manualSearchTimeout = setTimeout(() => {
      this.api.get<any[]>('/api/foods/search', { q: query }).subscribe({
        next: results => this.manualFoodResults = results || [],
        error: () => this.manualFoodResults = []
      });
    }, 300);
  }

  selectManualFood(food: any): void {
    this.manualSelectedFood = food;
    this.manualFoodSearch = food.name;
    this.manualFoodResults = [];
  }

  addManualMeal(): void {
    if (!this.manualSelectedFood || !this.manualGrams || this.manualGrams <= 0) return;
    const dateStr = this.formatDate(this.selectedDate);
    this.api.post('/api/meals', {
      date: dateStr,
      mealType: this.manualMealType,
      foodId: this.manualSelectedFood.id,
      grams: this.manualGrams
    }).subscribe({
      next: () => {
        this.snackBar.open(`${this.manualSelectedFood.name} aggiunto!`, '✓', { duration: 2000 });
        this.manualSelectedFood = null;
        this.manualFoodSearch = '';
        this.manualGrams = 100;
        this.loadMeals();
      },
      error: () => this.snackBar.open('Errore nell\'aggiunta', 'OK', { duration: 3000 })
    });
  }

  // --- Parsed Items Manipulation ---

  removeParsedItem(index: number): void {
    this.parsedItems.splice(index, 1);
  }

  searchFoodForParsed(event: Event, index: number): void {
    const query = (event.target as HTMLInputElement).value;
    this.parsedSearchIndex = index;
    if (this.parsedSearchTimeout) clearTimeout(this.parsedSearchTimeout);
    if (!query || query.length < 2) { this.parsedFoodResults = []; return; }
    this.parsedSearchTimeout = setTimeout(() => {
      this.api.get<any[]>('/api/foods/search', { q: query }).subscribe({
        next: results => this.parsedFoodResults = results || [],
        error: () => this.parsedFoodResults = []
      });
    }, 300);
  }

  selectFoodForParsed(food: any, index: number): void {
    const item = this.parsedItems[index];
    item.foodId = food.id;
    item.foodName = food.name;
    item.source = food.source;
    item.kcal100g = food.kcal100g;
    item.protein100g = food.protein100g;
    item.carbs100g = food.carbs100g;
    item.fat100g = food.fat100g;
    this.recalculate(item);
    this.parsedFoodResults = [];
    this.parsedSearchIndex = -1;
  }

  // --- AI Parsing ---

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
