import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { map, take } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { selectUserRole } from '../store/auth.selectors';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private store: Store, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const allowedRoles = route.data['roles'] as string[];
    return this.store.select(selectUserRole).pipe(
      take(1),
      map((role) => {
        if (role && allowedRoles.includes(role)) return true;
        this.router.navigate(['/dashboard']);
        return false;
      })
    );
  }
}
