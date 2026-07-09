import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-remaining-kcal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gf-card kcal-widget">
      <span class="gf-label">Rimanenti</span>
      <div class="kcal-widget__value">
        <span class="gf-value">{{ remaining() }}</span>
        <span class="kcal-widget__unit">kcal disponibili</span>
      </div>
      <div class="kcal-widget__bar">
        <span class="kcal-widget__bar-label">Consumate</span>
        <span class="kcal-widget__bar-value">{{ consumed() }} / {{ target() }}</span>
      </div>
      <div class="kcal-widget__progress">
        <div class="kcal-widget__progress-fill"
             [style.width.%]="progressPercent()"></div>
      </div>
    </div>
  `,
  styles: [`
    .kcal-widget {
      display: flex;
      flex-direction: column;
      gap: 12px;

      &__value {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      &__unit {
        font-size: 13px;
        color: var(--gf-text-secondary);
      }

      &__bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        color: var(--gf-text-secondary);
      }

      &__bar-value {
        font-weight: 600;
        color: var(--gf-text-primary);
      }

      &__progress {
        height: 6px;
        background: var(--gf-border);
        border-radius: 3px;
        overflow: hidden;
      }

      &__progress-fill {
        height: 100%;
        background: var(--gf-accent);
        border-radius: 3px;
        transition: width 0.5s ease;
      }
    }
  `]
})
export class RemainingKcalComponent {
  target = signal(2200);
  consumed = signal(1647);
  remaining = signal(553);

  progressPercent = signal(Math.round((1647 / 2200) * 100));
}
