import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-hydration-tracker',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="gf-card hydration-widget">
      <div class="hydration-widget__header">
        <mat-icon class="hydration-widget__icon">water_drop</mat-icon>
        <span class="gf-label">Idratazione</span>
      </div>

      <div class="hydration-widget__glasses">
        <button
          *ngFor="let glass of glasses(); let i = index"
          class="hydration-widget__glass"
          [class.hydration-widget__glass--filled]="i < current()"
          [class.hydration-widget__glass--empty]="i >= current()"
          (click)="toggleGlass(i)"
          [attr.aria-label]="'Bicchiere ' + (i + 1)">
          <mat-icon>{{ i < current() ? 'water_drop' : 'radio_button_unchecked' }}</mat-icon>
        </button>
      </div>

      <span class="hydration-widget__count">{{ current() }} / {{ target() }} bicchieri</span>
    </div>
  `,
  styles: [`
    .hydration-widget {
      display: flex;
      flex-direction: column;
      gap: 16px;

      &__header {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      &__icon {
        color: #38BDF8;
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      &__glasses {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 8px;
      }

      &__glass {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: none;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: var(--gf-transition);

        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
        }

        &--filled {
          background: rgba(56, 189, 248, 0.2);
          color: #38BDF8;
        }

        &--empty {
          background: var(--gf-bg-surface-hover);
          color: var(--gf-text-muted);
        }

        &:hover {
          transform: scale(1.1);
        }
      }

      &__count {
        font-size: 12px;
        color: var(--gf-text-secondary);
      }
    }
  `]
})
export class HydrationTrackerComponent {
  target = signal(8);
  current = signal(6);
  glasses = computed(() => Array(this.target()).fill(0));

  toggleGlass(index: number): void {
    if (index < this.current()) {
      this.current.set(index);
    } else {
      this.current.set(index + 1);
    }
  }
}
