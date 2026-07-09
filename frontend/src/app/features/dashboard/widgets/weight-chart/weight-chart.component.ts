import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-weight-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="gf-card weight-widget">
      <div class="weight-widget__header">
        <div>
          <span class="gf-label">Andamento Peso</span>
          <div class="weight-widget__current">
            <span class="gf-value gf-value--sm">{{ currentWeight() }}</span>
            <span class="weight-widget__unit">kg oggi</span>
          </div>
        </div>
        <div class="weight-widget__badge">
          ↓ {{ weightDelta() }} kg / 30 giorni
        </div>
      </div>

      <div class="weight-widget__chart">
        <canvas baseChart
                [datasets]="chartData.datasets"
                [labels]="chartData.labels"
                [options]="chartOptions"
                type="line">
        </canvas>
      </div>
    </div>
  `,
  styles: [`
    .weight-widget {
      display: flex;
      flex-direction: column;
      gap: 20px;

      &__header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }

      &__current {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-top: 4px;
      }

      &__unit {
        font-size: 14px;
        color: var(--gf-text-secondary);
      }

      &__badge {
        background: var(--gf-bg-surface-hover);
        border: 1px solid var(--gf-border);
        border-radius: 20px;
        padding: 6px 14px;
        font-size: 12px;
        font-weight: 500;
        color: var(--gf-text-primary);
      }

      &__chart {
        height: 200px;
        position: relative;
      }
    }
  `]
})
export class WeightChartComponent {
  currentWeight = signal(101.6);
  weightDelta = signal(2.6);

  chartData: ChartConfiguration<'line'>['data'] = {
    labels: ['10 Giu', '13 Giu', '16 Giu', '19 Giu', '22 Giu', '25 Giu', '28 Giu', '1 Lug', '4 Lug', '7 Lug'],
    datasets: [{
      data: [104.2, 103.8, 103.5, 103.1, 102.8, 102.4, 102.0, 101.8, 101.5, 101.6],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 6,
      pointHoverBackgroundColor: '#10B981',
    }]
  };

  chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1E1E1E',
        borderColor: '#333333',
        borderWidth: 1,
        titleColor: '#FFFFFF',
        bodyColor: '#A0A0A0',
        cornerRadius: 8,
        padding: 12,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#666666', font: { size: 11 } },
        border: { display: false },
      },
      y: {
        grid: { color: 'rgba(51, 51, 51, 0.5)' },
        ticks: { color: '#666666', font: { size: 11 } },
        border: { display: false },
      }
    },
    interaction: {
      intersect: false,
      mode: 'index',
    }
  };
}
