import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/services/api.service';

interface MacroBudget {
  targetKcal: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
  consumedKcal: number;
  consumedProteinG: number;
  consumedCarbsG: number;
  consumedFatG: number;
  remainingKcal: number;
  remainingProteinG: number;
  remainingCarbsG: number;
  remainingFatG: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatProgressBarModule],
  template: `
    <h2>Dashboard</h2>

    <div class="macro-grid" *ngIf="budget">
      <mat-card>
        <mat-card-header><mat-card-title>Calorie</mat-card-title></mat-card-header>
        <mat-card-content>
          <mat-progress-bar mode="determinate" [value]="getProgress(budget.consumedKcal, budget.targetKcal)"></mat-progress-bar>
          <p>{{ budget.consumedKcal | number:'1.0-0' }} / {{ budget.targetKcal }} kcal</p>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header><mat-card-title>Proteine</mat-card-title></mat-card-header>
        <mat-card-content>
          <mat-progress-bar mode="determinate" color="accent" [value]="getProgress(budget.consumedProteinG, budget.targetProteinG)"></mat-progress-bar>
          <p>{{ budget.consumedProteinG | number:'1.0-0' }} / {{ budget.targetProteinG }}g</p>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header><mat-card-title>Carboidrati</mat-card-title></mat-card-header>
        <mat-card-content>
          <mat-progress-bar mode="determinate" color="warn" [value]="getProgress(budget.consumedCarbsG, budget.targetCarbsG)"></mat-progress-bar>
          <p>{{ budget.consumedCarbsG | number:'1.0-0' }} / {{ budget.targetCarbsG }}g</p>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header><mat-card-title>Grassi</mat-card-title></mat-card-header>
        <mat-card-content>
          <mat-progress-bar mode="determinate" [value]="getProgress(budget.consumedFatG, budget.targetFatG)"></mat-progress-bar>
          <p>{{ budget.consumedFatG | number:'1.0-0' }} / {{ budget.targetFatG }}g</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .macro-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
    mat-card { padding: 16px; }
    mat-progress-bar { margin: 8px 0; }
  `]
})
export class DashboardComponent implements OnInit {
  budget: MacroBudget | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    const today = new Date().toISOString().split('T')[0];
    this.api.get<MacroBudget>('/api/meals/budget', { date: today }).subscribe({
      next: b => this.budget = b,
      error: () => this.budget = null
    });
  }

  getProgress(consumed: number, target: number): number {
    if (!target || target === 0) return 0;
    return Math.min(100, (consumed / target) * 100);
  }
}
