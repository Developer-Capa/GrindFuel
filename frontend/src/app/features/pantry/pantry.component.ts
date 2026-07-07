import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-pantry',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatListModule, MatIconModule, MatButtonModule, MatChipsModule],
  template: `
    <h2>Dispensa</h2>

    <mat-card *ngFor="let item of pantryItems" class="pantry-item">
      <mat-card-header>
        <mat-card-title>{{ item.foodName }}</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <mat-chip-set>
          <mat-chip *ngIf="item.infinite" color="primary" highlighted>∞</mat-chip>
          <mat-chip *ngIf="!item.infinite">{{ item.quantity }} × {{ item.packageWeightG }}g</mat-chip>
        </mat-chip-set>
      </mat-card-content>
      <mat-card-actions>
        <button mat-icon-button color="warn" (click)="removeItem(item.id)">
          <mat-icon>delete</mat-icon>
        </button>
      </mat-card-actions>
    </mat-card>

    <p *ngIf="pantryItems.length === 0">Dispensa vuota. Aggiungi alimenti!</p>
  `,
  styles: [`
    .pantry-item { margin-bottom: 12px; }
  `]
})
export class PantryComponent implements OnInit {
  pantryItems: any[] = [];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadPantry();
  }

  loadPantry(): void {
    this.api.get<any[]>('/api/pantry').subscribe(items => this.pantryItems = items);
  }

  removeItem(id: string): void {
    this.api.delete(`/api/pantry/${id}`).subscribe(() => this.loadPantry());
  }
}
