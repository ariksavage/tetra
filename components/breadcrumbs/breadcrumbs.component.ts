/**
 * The trail of pages above the current one.
 *
 * @author   Arik Savage
 * @since    2025-01-13
 * @modified 2026-12-30 by Arik Savage
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {  AppService  } from '@tetra/services/app.service';

@Component({
    standalone: true,
    selector: 'nav.breadcrumbs',
    imports: [CommonModule],
    templateUrl: './breadcrumbs.component.html',
    // The breadcrumbs change later, as the app moves between pages. Angular 22 does not look for such changes by default.
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './breadcrumbs.component.scss'
})
export class BreadcrumbsComponent {
  breadcrumbs: Array<any> = [];
  constructor(
    protected app: AppService,
  ) {

    app.getBreadcrumbs().subscribe((breadcrumbs: Array<any>) => {
      this.breadcrumbs = breadcrumbs;
    });
  }
}
