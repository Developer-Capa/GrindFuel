import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/services/api.service';

interface FoodItem {
  id: string;
  name: string;
  barcode: string | null;
  kcal100g: number;
  protein100g: number;
  carbs100g: number;
  fat100g: number;
  fiber100g: number | null;
  source: string;
}

@Component({
  selector: 'app-food-database',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatInputModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatSlideToggleModule, MatProgressSpinnerModule
  ],
  template: `
    <h2>🗄️ Database Cibi</h2>

    <!-- Controlli -->
    <div class="controls">
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Cerca alimento</mat-label>
        <input matInput [(ngModel)]="searchQuery" (input)="onSearch()" placeholder="Es. trota, pasta...">
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>

      <mat-slide-toggle [(ngModel)]="showNonCustom" (change)="onSearch()">
        Mostra anche cibi da database esterno
      </mat-slide-toggle>

      <button mat-raised-button color="accent" (click)="showCreateForm = !showCreateForm">
        <mat-icon>add_circle_outline</mat-icon> Crea cibo personalizzato
      </button>
    </div>

    <!-- Form creazione -->
    <mat-card *ngIf="showCreateForm" class="create-card">
      <mat-card-content>
        <h4>✏️ Nuovo cibo personalizzato <small>(valori per 100g)</small></h4>
        <div class="create-form">
          <mat-form-field appearance="outline" class="field name-field">
            <mat-label>Nome</mat-label>
            <input matInput [(ngModel)]="newFood.name" placeholder="Es. Trota alla griglia">
          </mat-form-field>
          <mat-form-field appearance="outline" class="field">
            <mat-label>Kcal</mat-label>
            <input matInput type="number" [(ngModel)]="newFood.kcal100g" min="0">
          </mat-form-field>
          <mat-form-field appearance="outline" class="field">
            <mat-label>Proteine (g)</mat-label>
            <input matInput type="number" [(ngModel)]="newFood.protein100g" min="0">
          </mat-form-field>
          <mat-form-field appearance="outline" class="field">
            <mat-label>Carboidrati (g)</mat-label>
            <input matInput type="number" [(ngModel)]="newFood.carbs100g" min="0">
          </mat-form-field>
          <mat-form-field appearance="outline" class="field">
            <mat-label>Grassi (g)</mat-label>
            <input matInput type="number" [(ngModel)]="newFood.fat100g" min="0">
          </mat-form-field>
        </div>
        <div class="form-actions">
          <button mat-raised-button color="primary" (click)="createFood()" [disabled]="!newFood.name">
            <mat-icon>save</mat-icon> Salva
          </button>
          <button mat-button (click)="showCreateForm = false">Annulla</button>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Tabella cibi -->
    <div class="table-container">
      <table class="food-table" *ngIf="foods.length > 0">
        <thead>
          <tr>
            <th class="col-source"></th>
            <th class="col-name">Nome</th>
            <th class="col-num">Kcal</th>
            <th class="col-num">Prot</th>
            <th class="col-num">Carb</th>
            <th class="col-num">Grassi</th>
            <th class="col-actions">Azioni</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let food of foods" [class.editing]="editingId === food.id">
            <!-- Source badge -->
            <td class="col-source">
              <span *ngIf="food.source === 'user'" class="badge-custom" title="Cibo personalizzato">✏️</span>
              <span *ngIf="food.source !== 'user'" class="badge-db" title="Database esterno">🌐</span>
            </td>

            <!-- Nome -->
            <td class="col-name">
              <input *ngIf="editingId === food.id" class="inline-input"
                     [(ngModel)]="editFood.name">
              <span *ngIf="editingId !== food.id">{{ food.name }}</span>
            </td>

            <!-- Kcal -->
            <td class="col-num">
              <input *ngIf="editingId === food.id" type="number" class="inline-input num-input"
                     [(ngModel)]="editFood.kcal100g" min="0">
              <span *ngIf="editingId !== food.id">{{ food.kcal100g | number:'1.0-0' }}</span>
            </td>

            <!-- Proteine -->
            <td class="col-num">
              <input *ngIf="editingId === food.id" type="number" class="inline-input num-input"
                     [(ngModel)]="editFood.protein100g" min="0">
              <span *ngIf="editingId !== food.id">{{ food.protein100g | number:'1.0-1' }}</span>
            </td>

            <!-- Carboidrati -->
            <td class="col-num">
              <input *ngIf="editingId === food.id" type="number" class="inline-input num-input"
                     [(ngModel)]="editFood.carbs100g" min="0">
              <span *ngIf="editingId !== food.id">{{ food.carbs100g | number:'1.0-1' }}</span>
            </td>

            <!-- Grassi -->
            <td class="col-num">
              <input *ngIf="editingId === food.id" type="number" class="inline-input num-input"
                     [(ngModel)]="editFood.fat100g" min="0">
              <span *ngIf="editingId !== food.id">{{ food.fat100g | number:'1.0-1' }}</span>
            </td>

            <!-- Azioni -->
            <td class="col-actions">
              <div *ngIf="editingId === food.id" class="action-btns">
                <button mat-icon-button color="primary" (click)="saveEditFood(food)">
                  <mat-icon>check</mat-icon>
                </button>
                <button mat-icon-button (click)="cancelEditFood()">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
              <div *ngIf="editingId !== food.id" class="action-btns">
                <button mat-icon-button (click)="startEditFood(food)" title="Modifica (crea copia personalizzata)">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button color="warn" *ngIf="food.source === 'user'" (click)="deleteFood(food.id)"
                        title="Elimina">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <p *ngIf="foods.length === 0 && !loading" class="empty">
        Nessun risultato. Prova a cercare qualcosa o crea un cibo personalizzato.
      </p>
      <mat-spinner *ngIf="loading" diameter="32"></mat-spinner>
    </div>

    <!-- Paginazione -->
    <div class="pagination" *ngIf="foods.length > 0">
      <button mat-button [disabled]="page === 0" (click)="changePage(-1)">
        <mat-icon>chevron_left</mat-icon> Precedente
      </button>
      <span>Pagina {{ page + 1 }}</span>
      <button mat-button [disabled]="foods.length < pageSize" (click)="changePage(1)">
        Successiva <mat-icon>chevron_right</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; }
    h2 { color: var(--gf-text-primary); font-weight: 700; }
    .controls { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 16px; }
    .search-field { flex: 1; min-width: 250px; }

    .create-card { margin-bottom: 16px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .create-card h4 { margin-bottom: 12px; color: var(--gf-text-primary); }
    .create-card h4 small { font-weight: 400; color: var(--gf-text-muted); }
    .create-form { display: flex; flex-wrap: wrap; gap: 12px; }
    .field { flex: 1; min-width: 100px; }
    .name-field { min-width: 200px; flex: 2; }
    .form-actions { margin-top: 12px; display: flex; gap: 8px; }

    .table-container { overflow-x: auto; }
    .food-table { width: 100%; border-collapse: collapse; font-size: 0.9em; border: 1px solid var(--gf-border); }
    .food-table th {
      background: var(--gf-bg-surface); padding: 10px 12px; text-align: left;
      font-weight: 600; font-size: 0.85em; color: var(--gf-text-secondary); border-bottom: 2px solid var(--gf-border);
    }
    .food-table td { padding: 8px 12px; border-bottom: 1px solid var(--gf-border-light); vertical-align: middle; color: var(--gf-text-primary); }
    .food-table tr:hover { background: var(--gf-bg-surface-hover); }
    .food-table tr.editing { background: var(--gf-accent-glow); }

    .col-source { width: 40px; text-align: center; }
    .col-name { min-width: 200px; }
    .col-num { width: 70px; text-align: right; }
    .col-actions { width: 90px; text-align: center; }

    .badge-custom { font-size: 1em; }
    .badge-db { font-size: 1em; }

    .inline-input {
      border: 1px solid var(--gf-accent); border-radius: 4px; padding: 4px 8px;
      font-size: 0.9em; outline: none; background: var(--gf-bg-surface); color: var(--gf-text-primary); width: 100%;
    }
    .inline-input:focus { box-shadow: 0 0 0 2px var(--gf-accent-glow); }
    .num-input { width: 70px; text-align: right; }
    .action-btns { display: flex; gap: 0; }

    .empty { color: var(--gf-text-muted); font-style: italic; margin-top: 24px; text-align: center; }
    .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 16px; color: var(--gf-text-secondary); }
  `]
})
export class FoodDatabaseComponent implements OnInit {
  foods: FoodItem[] = [];
  searchQuery = '';
  showNonCustom = true;
  showCreateForm = false;
  loading = false;
  page = 0;
  pageSize = 20;

  editingId: string | null = null;
  editFood = { name: '', kcal100g: 0, protein100g: 0, carbs100g: 0, fat100g: 0 };

  newFood = { name: '', kcal100g: 0, protein100g: 0, carbs100g: 0, fat100g: 0 };

  private searchTimeout: any = null;

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.onSearch();
  }

  onSearch(): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadFoods(), 300);
  }

  loadFoods(): void {
    const query = this.searchQuery.trim() || 'a';
    this.loading = true;
    this.api.get<FoodItem[]>('/api/foods/search', { q: query }).subscribe({
      next: results => {
        let foods = results || [];
        if (!this.showNonCustom) {
          foods = foods.filter(f => f.source === 'user');
        }
        this.foods = foods;
        this.loading = false;
      },
      error: () => { this.foods = []; this.loading = false; }
    });
  }

  changePage(delta: number): void {
    this.page += delta;
    this.loadFoods();
  }

  // --- Create ---
  createFood(): void {
    if (!this.newFood.name.trim()) return;
    this.api.post<FoodItem>('/api/foods', {
      name: this.newFood.name,
      barcode: null,
      kcal100g: this.newFood.kcal100g,
      protein100g: this.newFood.protein100g,
      carbs100g: this.newFood.carbs100g,
      fat100g: this.newFood.fat100g,
      fiber100g: null
    }).subscribe({
      next: () => {
        this.snackBar.open(`"${this.newFood.name}" creato! ✏️`, '✓', { duration: 3000 });
        this.newFood = { name: '', kcal100g: 0, protein100g: 0, carbs100g: 0, fat100g: 0 };
        this.showCreateForm = false;
        this.loadFoods();
      },
      error: () => this.snackBar.open('Errore nella creazione', 'OK', { duration: 3000 })
    });
  }

  // --- Edit (creates user copy if from external source) ---
  startEditFood(food: FoodItem): void {
    this.editingId = food.id;
    this.editFood = {
      name: food.name,
      kcal100g: food.kcal100g,
      protein100g: food.protein100g,
      carbs100g: food.carbs100g,
      fat100g: food.fat100g
    };
  }

  cancelEditFood(): void {
    this.editingId = null;
  }

  saveEditFood(food: FoodItem): void {
    if (food.source === 'user') {
      // Update existing custom food
      this.api.put<FoodItem>(`/api/foods/${food.id}`, {
        name: this.editFood.name,
        kcal100g: this.editFood.kcal100g,
        protein100g: this.editFood.protein100g,
        carbs100g: this.editFood.carbs100g,
        fat100g: this.editFood.fat100g,
        fiber100g: null
      }).subscribe({
        next: () => {
          this.snackBar.open('Cibo aggiornato ✓', '✓', { duration: 2000 });
          this.editingId = null;
          this.loadFoods();
        },
        error: () => this.snackBar.open('Errore nell\'aggiornamento', 'OK', { duration: 3000 })
      });
    } else {
      // Create a custom copy
      this.api.post<FoodItem>('/api/foods', {
        name: this.editFood.name,
        barcode: null,
        kcal100g: this.editFood.kcal100g,
        protein100g: this.editFood.protein100g,
        carbs100g: this.editFood.carbs100g,
        fat100g: this.editFood.fat100g,
        fiber100g: null
      }).subscribe({
        next: () => {
          this.snackBar.open(`Copia personalizzata creata! ✏️ L'originale resta nel database.`, '✓', { duration: 4000 });
          this.editingId = null;
          this.loadFoods();
        },
        error: () => this.snackBar.open('Errore nella creazione', 'OK', { duration: 3000 })
      });
    }
  }

  // --- Delete ---
  deleteFood(id: string): void {
    this.api.delete(`/api/foods/${id}`).subscribe({
      next: () => {
        this.snackBar.open('Cibo eliminato', '✓', { duration: 2000 });
        this.loadFoods();
      },
      error: () => this.snackBar.open('Errore nell\'eliminazione', 'OK', { duration: 3000 })
    });
  }
}
