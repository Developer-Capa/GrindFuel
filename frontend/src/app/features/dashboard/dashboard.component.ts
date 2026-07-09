import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RemainingKcalComponent } from './widgets/remaining-kcal/remaining-kcal.component';
import { MacrosOverviewComponent } from './widgets/macros-overview/macros-overview.component';
import { HydrationTrackerComponent } from './widgets/hydration-tracker/hydration-tracker.component';
import { WeightChartComponent } from './widgets/weight-chart/weight-chart.component';
import { AiSuggestionComponent } from './widgets/ai-suggestion/ai-suggestion.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RemainingKcalComponent,
    MacrosOverviewComponent,
    HydrationTrackerComponent,
    WeightChartComponent,
    AiSuggestionComponent,
  ],
  template: `
    <!-- Header -->
    <header class="dashboard-header">
      <span class="dashboard-header__date">{{ today | uppercase }}</span>
      <h1 class="dashboard-header__greeting">Buon allenamento, atleta.</h1>
    </header>

    <!-- Bento Grid -->
    <div class="bento-grid">
      <!-- Row 1 -->
      <app-remaining-kcal class="bento-grid__item bento-grid__item--kcal"></app-remaining-kcal>
      <app-macros-overview class="bento-grid__item bento-grid__item--macros"></app-macros-overview>
      <app-hydration-tracker class="bento-grid__item bento-grid__item--hydration"></app-hydration-tracker>

      <!-- Row 2 -->
      <app-weight-chart class="bento-grid__item bento-grid__item--weight"></app-weight-chart>
      <app-ai-suggestion class="bento-grid__item bento-grid__item--ai"></app-ai-suggestion>
    </div>
  `,
  styles: [`
    .dashboard-header {
      margin-bottom: 32px;

      &__date {
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 1.5px;
        color: var(--gf-text-secondary);
      }

      &__greeting {
        font-size: 32px;
        font-weight: 800;
        color: var(--gf-text-primary);
        margin: 4px 0 0;
      }
    }

    .bento-grid {
      display: grid;
      grid-template-columns: 1fr 1.8fr 1fr;
      grid-template-rows: auto auto;
      gap: 20px;

      &__item--kcal {
        grid-column: 1;
        grid-row: 1;
      }

      &__item--macros {
        grid-column: 2;
        grid-row: 1;
      }

      &__item--hydration {
        grid-column: 3;
        grid-row: 1;
      }

      &__item--weight {
        grid-column: 1 / 3;
        grid-row: 2;
      }

      &__item--ai {
        grid-column: 3;
        grid-row: 2;
      }
    }

    @media (max-width: 1200px) {
      .bento-grid {
        grid-template-columns: 1fr 1fr;

        &__item--macros { grid-column: 1 / -1; }
        &__item--weight { grid-column: 1 / -1; }
        &__item--ai { grid-column: 1 / -1; }
      }
    }
  `]
})
export class DashboardComponent {
  today: string;

  constructor() {
    const now = new Date();
    this.today = now.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }
}
