import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stars-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stars" [class.readonly]="readonly">
      <span *ngFor="let star of [1,2,3,4,5]; let i = index"
        (click)="setRating(i + 1)"
        [class.filled]="i < value"
        [class.readonly]="readonly">
        {{ i < value ? '★' : '☆' }}
      </span>
    </div>
  `,
  styles: [`
    .stars span { cursor: pointer; font-size: 20px; color: #334155; transition: color 0.2s; }
    .stars span:hover:not(.readonly) { color: #f59e0b; }
    .stars span.filled { color: #f59e0b; }
    .stars.readonly span { cursor: default; }
  `]
})
export class StarsRatingComponent {
  @Input() value = 0;
  @Input() readonly = false;
  @Output() valueChange = new EventEmitter<number>();

  setRating(val: number) {
    if (!this.readonly) {
      this.value = val;
      this.valueChange.emit(val);
    }
  }
}
