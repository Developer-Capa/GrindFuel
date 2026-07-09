import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-pantry',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatListModule, MatIconModule, MatButtonModule, MatChipsModule, MatInputModule, MatCheckboxModule, MatSnackBarModule],
  template: `
    <h2>Dispensa</h2>

    <!-- Form aggiungi -->
    <mat-card class="add-card" *ngIf="showAddForm">
      <mat-card-header><mat-card-title>Aggiungi alimento</mat-card-title></mat-card-header>
      <mat-card-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Cerca alimento</mat-label>
          <input matInput [(ngModel)]="searchQuery" (keyup.enter)="searchFood()" placeholder="Es. pasta, pollo...">
          <button mat-icon-button matSuffix (click)="searchFood()"><mat-icon>search</mat-icon></button>
        </mat-form-field>

        <div *ngIf="searchResults.length > 0" class="search-results">
          <mat-list>
            <mat-list-item *ngFor="let food of searchResults" (click)="selectFood(food)" class="clickable">
              <span matListItemTitle>{{ food.name }}</span>
              <span matListItemLine>{{ food.kcal100g }} kcal/100g | P:{{ food.protein100g }}g C:{{ food.carbs100g }}g F:{{ food.fat100g }}g</span>
            </mat-list-item>
          </mat-list>
        </div>

        <div *ngIf="selectedFood" class="selected-food">
          <p><strong>Selezionato:</strong> {{ selectedFood.name }}</p>
          <div class="form-row">
            <mat-form-field appearance="outline">
              <mat-label>Quantità (confezioni)</mat-label>
              <input matInput type="number" [(ngModel)]="newQuantity" min="0">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Peso confezione (g)</mat-label>
              <input matInput type="number" [(ngModel)]="newPackageWeight" min="0">
            </mat-form-field>
          </div>
          <mat-checkbox [(ngModel)]="newInfinite">Quantità infinita (∞)</mat-checkbox>
          <div class="actions">
            <button mat-raised-button color="primary" (click)="addToPantry()">Aggiungi</button>
            <button mat-button (click)="cancelAdd()">Annulla</button>
          </div>
        </div>
      </mat-card-content>
    </mat-card>

    <button mat-fab color="primary" class="fab" (click)="showAddForm = true" *ngIf="!showAddForm">
      <mat-icon>add</mat-icon>
    </button>

    <!-- Lista dispensa -->
    <mat-card *ngFor="let item of pantryItems" class="pantry-item">
      <mat-card-header>
        <mat-card-title>{{ item.foodName }}</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <mat-chip-set>
          <mat-chip *ngIf="item.infinite" color="primary" highlighted>∞</mat-chip>
          <mat-chip *ngIf="!item.infinite && item.quantity">{{ item.quantity | number:'1.1-1' }} × {{ item.packageWeightG }}g</mat-chip>
        </mat-chip-set>
      </mat-card-content>
      <mat-card-actions>
        <button mat-icon-button color="warn" (click)="removeItem(item.id)">
          <mat-icon>delete</mat-icon>
        </button>
      </mat-card-actions>
    </mat-card>

    <p *ngIf="pantryItems.length === 0 && !showAddForm">Dispensa vuota. Clicca + per aggiungere alimenti!</p>
  `,
  styles: [`
    :host { display: block; }
    h2 { color: var(--gf-text-primary); font-weight: 700; }
    .pantry-item { margin-bottom: 12px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .add-card { margin-bottom: 24px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
    .full-width { width: 100%; }
    .search-results { max-height: 200px; overflow-y: auto; border: 1px solid var(--gf-border); border-radius: var(--gf-radius-xs); margin-bottom: 12px; }
    .clickable { cursor: pointer; }
    .clickable:hover { background: var(--gf-bg-surface-hover); }
    .selected-food { margin-top: 12px; padding: 12px; background: var(--gf-accent-glow); border: 1px solid var(--gf-accent); border-radius: var(--gf-radius-xs); }
    .selected-food p { color: var(--gf-text-primary); }
    .form-row { display: flex; gap: 12px; margin-top: 8px; }
    .actions { margin-top: 12px; display: flex; gap: 12px; }
    .fab { position: fixed; bottom: 24px; right: 24px; }
    p { color: var(--gf-text-muted); }
  `]
})
export class PantryComponent implements OnInit {
  pantryItems: any[] = [];
  showAddForm = false;
  searchQuery = '';
  searchResults: any[] = [];
  selectedFood: any = null;
  newQuantity: number | null = 1;
  newPackageWeight: number | null = null;
  newInfinite = false;

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadPantry();
  }

  loadPantry(): void {
    this.api.get<any[]>('/api/pantry').subscribe(items => this.pantryItems = items || []);
  }

  searchFood(): void {
    if (!this.searchQuery.trim()) return;
    this.api.get<any>('/api/foods/search', { q: this.searchQuery }).subscribe(results => {
      this.searchResults = results || [];
    });
  }

  selectFood(food: any): void {
    this.selectedFood = food;
    this.searchResults = [];
  }

  addToPantry(): void {
    if (!this.selectedFood) return;
    this.api.post('/api/pantry', {
      foodId: this.selectedFood.id,
      quantity: this.newInfinite ? null : this.newQuantity,
      packageWeightG: this.newPackageWeight,
      infinite: this.newInfinite,
      lowThreshold: null
    }).subscribe({
      next: () => {
        this.snackBar.open('Alimento aggiunto alla dispensa!', 'OK', { duration: 3000 });
        this.cancelAdd();
        this.loadPantry();
      },
      error: () => this.snackBar.open('Errore nell\'aggiunta', 'OK', { duration: 3000 })
    });
  }

  cancelAdd(): void {
    this.showAddForm = false;
    this.searchQuery = '';
    this.searchResults = [];
    this.selectedFood = null;
    this.newQuantity = 1;
    this.newPackageWeight = null;
    this.newInfinite = false;
  }

  removeItem(id: string): void {
    this.api.delete(`/api/pantry/${id}`).subscribe(() => {
      this.snackBar.open('Rimosso dalla dispensa', 'OK', { duration: 2000 });
      this.loadPantry();
    });
  }
}
