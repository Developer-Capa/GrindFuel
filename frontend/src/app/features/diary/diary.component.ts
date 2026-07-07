import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-diary',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatListModule],
  template: `
    <h2>Diario Alimentare</h2>

    <mat-card class="chat-card">
      <mat-card-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Cosa hai mangiato?</mat-label>
          <input matInput [(ngModel)]="inputText" (keyup.enter)="parseMeal()"
                 placeholder="Es. 80g di pasta al pomodoro e un'insalata">
          <button mat-icon-button matSuffix (click)="parseMeal()" [disabled]="loading">
            <mat-icon>send</mat-icon>
          </button>
        </mat-form-field>

        <mat-spinner *ngIf="loading" diameter="32"></mat-spinner>

        <div *ngIf="parsedItems.length > 0" class="results">
          <h3>Risultato AI</h3>
          <mat-list>
            <mat-list-item *ngFor="let item of parsedItems">
              <span matListItemTitle>{{ item.foodName }} — {{ item.grams }}g</span>
              <span matListItemLine>
                {{ item.kcal | number:'1.0-0' }} kcal |
                P: {{ item.proteinG | number:'1.0-0' }}g |
                C: {{ item.carbsG | number:'1.0-0' }}g |
                F: {{ item.fatG | number:'1.0-0' }}g
                <span *ngIf="item.estimated" class="estimated">(stimato)</span>
              </span>
            </mat-list-item>
          </mat-list>
          <p class="total">
            <strong>Totale: {{ totalKcal | number:'1.0-0' }} kcal</strong>
          </p>
          <button mat-raised-button color="primary" (click)="confirmMeal()">Conferma e salva</button>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-card { max-width: 700px; }
    .full-width { width: 100%; }
    .results { margin-top: 16px; }
    .estimated { color: orange; font-style: italic; }
    .total { margin-top: 12px; font-size: 1.1em; }
  `]
})
export class DiaryComponent {
  inputText = '';
  loading = false;
  parsedItems: any[] = [];
  totalKcal = 0;

  constructor(private api: ApiService) {}

  parseMeal(): void {
    if (!this.inputText.trim()) return;
    this.loading = true;
    this.parsedItems = [];

    this.api.post<any>('/api/meals/parse', { text: this.inputText }).subscribe({
      next: res => {
        this.parsedItems = res.parsedItems || [];
        this.totalKcal = res.totalKcal || 0;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  confirmMeal(): void {
    // TODO: salvare ogni item come meal_log
    console.log('Confirming meal items:', this.parsedItems);
    this.parsedItems = [];
    this.inputText = '';
  }
}
