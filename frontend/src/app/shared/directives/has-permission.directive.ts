import { Directive, Input, TemplateRef, ViewContainerRef, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectUserRole } from '../../core/store/auth.selectors';

@Directive({
  selector: '[appHasRole]',
  standalone: true,
})
export class HasRoleDirective implements OnInit {
  @Input() appHasRole: string[] = [];

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private store: Store
  ) {}

  ngOnInit() {
    this.store.select(selectUserRole).subscribe((role) => {
      this.viewContainer.clear();
      if (role && this.appHasRole.includes(role)) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
