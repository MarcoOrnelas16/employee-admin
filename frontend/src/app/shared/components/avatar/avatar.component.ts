import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="avatar" [style.width.px]="size" [style.height.px]="size"
      [style.fontSize.px]="size * 0.4"
      [style.background]="bgColor">
      {{ initials }}
    </div>
  `,
  styles: [`
    .avatar {
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 600;
      font-size: 14px;
    }
  `]
})
export class AvatarComponent {
  @Input() firstName = '';
  @Input() lastName = '';
  @Input() size = 40;
  @Input() bgColor = '#06b6d4';

  get initials(): string {
    return (this.firstName[0] || '') + (this.lastName[0] || '');
  }
}
