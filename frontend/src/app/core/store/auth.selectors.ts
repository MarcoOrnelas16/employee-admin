import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

export const selectAuthState = createFeatureSelector<AuthState>('auth');
export const selectIsAuthenticated = createSelector(selectAuthState, (s) => s.isAuthenticated);
export const selectUserRole = createSelector(selectAuthState, (s) => s.role);
export const selectAuthError = createSelector(selectAuthState, (s) => s.error);
