import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

interface AiMealSuggestion {
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

@Component({
  selector: 'app-ai-suggestion',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="gf-card gf-card--accent ai-widget">
      <div class="ai-widget__header">
        <mat-icon class="ai-widget__sparkle">auto_awesome</mat-icon>
        <span class="ai-widget__title">AI SUGGERISCE</span>
      </div>

      <p class="ai-widget__text">
        Per chiudere i macro mancano
        <strong>48g proteine</strong>. Prova con:
      </p>

      <div class="ai-widget__meal" *ngIf="suggestion() as meal">
        <span class="ai-widget__meal-name">{{ meal.name }}</span>
        <span class="ai-widget__meal-macros">
          ~{{ meal.kcal }} kcal · {{ meal.protein }}g prot · {{ meal.carbs }}g carb · {{ meal.fat }}g grassi
        </span>
      </div>

      <button class="gf-btn-accent" (click)="accept()" aria-label="Accetta suggerimento AI">
        Accetta & Aggiungi
      </button>
    </div>
  `,
  styles: [`
    .ai-widget {
      display: flex;
      flex-direction: column;
      gap: 14px;

      &__header {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      &__sparkle {
        color: var(--gf-accent);
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      &__title {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 1.2px;
        color: var(--gf-accent);
      }

      &__text {
        font-size: 13px;
        color: var(--gf-text-secondary);
        margin: 0;
        line-height: 1.5;

        strong {
          color: var(--gf-text-primary);
        }
      }

      &__meal {
        background: var(--gf-bg-surface);
        border: 1px solid var(--gf-border);
        border-radius: var(--gf-radius-xs);
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      &__meal-name {
        font-size: 14px;
        font-weight: 600;
        color: var(--gf-text-primary);
      }

      &__meal-macros {
        font-size: 11px;
        color: var(--gf-text-muted);
      }
    }
  `]
})
export class AiSuggestionComponent {
  suggestion = signal<AiMealSuggestion>({
    name: 'Petto di pollo · Asparagi',
    kcal: 280,
    protein: 52,
    carbs: 8,
    fat: 4,
  });

  accept(): void {
    // TODO: call API to add suggestion to diary
    console.log('AI suggestion accepted:', this.suggestion());
  }
}
