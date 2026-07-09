import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface MacroData {
  label: string;
  value: number;
  unit: string;
  remaining: number;
  target: number;
  color: string;
}

@Component({
  selector: 'app-macros-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gf-card macros-widget">
      <div class="macros-widget__rings">
        <div class="macro-ring" *ngFor="let macro of macros()">
          <svg viewBox="0 0 120 120" class="macro-ring__svg">
            <!-- Background circle -->
            <circle cx="60" cy="60" r="50"
                    fill="none"
                    stroke="var(--gf-border)"
                    stroke-width="8"/>
            <!-- Progress circle -->
            <circle cx="60" cy="60" r="50"
                    fill="none"
                    [attr.stroke]="macro.color"
                    stroke-width="8"
                    stroke-linecap="round"
                    [attr.stroke-dasharray]="circumference"
                    [attr.stroke-dashoffset]="getOffset(macro)"
                    class="macro-ring__progress"/>
          </svg>
          <div class="macro-ring__center">
            <span class="macro-ring__value">{{ macro.value }}</span>
            <span class="macro-ring__unit">{{ macro.unit }}</span>
          </div>
          <span class="macro-ring__label" [style.color]="macro.color">
            {{ macro.label | uppercase }}
          </span>
          <span class="macro-ring__remaining">{{ macro.remaining }} rimasti</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .macros-widget {
      display: flex;
      align-items: center;
      justify-content: center;

      &__rings {
        display: flex;
        gap: 40px;
        align-items: center;
        justify-content: center;
      }
    }

    .macro-ring {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      position: relative;

      &__svg {
        width: 120px;
        height: 120px;
        transform: rotate(-90deg);
      }

      &__progress {
        transition: stroke-dashoffset 0.8s ease;
      }

      &__center {
        position: absolute;
        top: 0;
        left: 0;
        width: 120px;
        height: 120px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }

      &__value {
        font-size: 24px;
        font-weight: 800;
        color: var(--gf-text-primary);
      }

      &__unit {
        font-size: 10px;
        color: var(--gf-text-muted);
      }

      &__label {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 1px;
      }

      &__remaining {
        font-size: 11px;
        color: var(--gf-text-muted);
      }
    }
  `]
})
export class MacrosOverviewComponent {
  circumference = 2 * Math.PI * 50; // ~314.16

  macros = signal<MacroData[]>([
    { label: 'Proteine', value: 142, unit: 'g', remaining: 48, target: 190, color: 'var(--gf-protein)' },
    { label: 'Carboidrati', value: 178, unit: 'g', remaining: 57, target: 235, color: 'var(--gf-carbs)' },
    { label: 'Grassi', value: 41, unit: 'g', remaining: 14, target: 55, color: 'var(--gf-fat)' },
  ]);

  getOffset(macro: MacroData): number {
    const progress = Math.min(1, macro.value / macro.target);
    return this.circumference * (1 - progress);
  }
}
