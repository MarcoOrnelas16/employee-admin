import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { login } from '../../core/store/auth.actions';
import { selectIsAuthenticated, selectAuthError } from '../../core/store/auth.selectors';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatInputModule, MatButtonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <div class="login-header">
          <mat-icon style="color:#06b6d4;font-size:40px;width:40px;height:40px">admin_panel_settings</mat-icon>
          <h1>Employee Admin</h1>
          <p class="subtitle">Inicia sesión para continuar</p>
        </div>

        <mat-card-content>
          <div *ngIf="error$ | async as error" class="error-msg">
            <mat-icon>error_outline</mat-icon> {{ error }}
          </div>

          <mat-form-field appearance="outline" style="width:100%">
            <mat-label>Email</mat-label>
            <input matInput type="email" [(ngModel)]="email" placeholder="admin@empresa.com">
          </mat-form-field>

          <mat-form-field appearance="outline" style="width:100%">
            <mat-label>Contraseña</mat-label>
            <input matInput type="password" [(ngModel)]="password"
              (keyup.enter)="onLogin()" placeholder="••••••••">
          </mat-form-field>
        </mat-card-content>

        <mat-card-actions style="padding:16px">
          <button mat-raised-button color="primary" style="width:100%"
            [disabled]="!email || !password || (loading$ | async)"
            (click)="onLogin()">
            <mat-spinner *ngIf="loading$ | async" diameter="20" style="display:inline-block;margin-right:8px"></mat-spinner>
            Iniciar Sesión
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
    }
    .login-card {
      width: 400px;
      padding: 32px;
      background: #1e293b;
      border-radius: 12px;
    }
    .login-header {
      text-align: center;
      margin-bottom: 24px;
    }
    .login-header h1 {
      margin: 8px 0 4px;
      color: #f8fafc;
      font-size: 24px;
    }
    .subtitle {
      color: #94a3b8;
      font-size: 14px;
      margin: 0;
    }
    .error-msg {
      background: rgba(239,68,68,0.1);
      border: 1px solid #ef4444;
      color: #fca5a5;
      padding: 8px 12px;
      border-radius: 8px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  constructor(private store: Store, private router: Router) {
    this.loading$ = this.store.select(selectIsAuthenticated);
    this.error$ = this.store.select(selectAuthError);
    this.store.select(selectIsAuthenticated).subscribe((auth) => {
      if (auth) this.router.navigate(['/dashboard']);
    });
  }

  onLogin(): void {
    if (this.email && this.password) {
      this.store.dispatch(login({ email: this.email, password: this.password }));
    }
  }
}
