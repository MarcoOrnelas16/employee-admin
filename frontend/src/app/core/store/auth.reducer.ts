import { createReducer, on } from '@ngrx/store';
import { loginSuccess, loginFailure, logout, setRole } from './auth.actions';

export interface AuthState {
  isAuthenticated: boolean;
  role: string | null;
  error: string | null;
}

export const initialState: AuthState = {
  isAuthenticated: !!localStorage.getItem('accessToken'),
  role: null,
  error: null,
};

export const authReducer = createReducer(
  initialState,
  on(loginSuccess, (state) => ({ ...state, isAuthenticated: true, error: null })),
  on(loginFailure, (state, { error }) => ({ ...state, error })),
  on(logout, () => ({ isAuthenticated: false, role: null, error: null })),
  on(setRole, (state, { role }) => ({ ...state, role }))
);
