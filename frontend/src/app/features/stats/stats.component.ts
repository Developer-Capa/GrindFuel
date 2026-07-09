import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule, MatCardModule, BaseChartDirective],
  template: `
    <h2>Statistiche</h2>

    <mat-card>
      <mat-card-header><mat-card-title>Andamento Peso</mat-card-title></mat-card-header>
      <mat-card-content>
        <canvas baseChart
          [datasets]="weightChartData.datasets"
          [labels]="weightChartData.labels"
          [options]="chartOptions"
          type="line">
        </canvas>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    :host { display: block; }
    h2 { color: var(--gf-text-primary); font-weight: 700; }
    mat-card { margin-bottom: 16px; max-width: 800px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); border-radius: var(--gf-radius-sm); }
  `]
})
export class StatsComponent implements OnInit {
  weightChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [{ data: [], label: 'Peso (kg)', tension: 0.3 }]
  };

  chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    scales: { y: { beginAtZero: false } }
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    const to = new Date().toISOString().split('T')[0];
    const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    this.api.get<any[]>('/api/stats/weight', { from, to }).subscribe(entries => {
      this.weightChartData = {
        labels: entries.map(e => e.date),
        datasets: [{ data: entries.map(e => e.weightKg), label: 'Peso (kg)', tension: 0.3 }]
      };
    });
  }
}
