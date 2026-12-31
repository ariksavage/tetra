/**
 * The links to a section's other pages.
 *
 * @author   Arik Savage
 * @since    2025-04-28
 * @modified 2026-12-30 by Arik Savage
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {  AppService  } from '@tetra/services/app.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'nav.secondary-nav',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './secondary-nav.component.html',
  // The items change later, as the app moves between pages. Angular 22 does not look for such changes by default.
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './secondary-nav.component.scss'
})
export class SecondaryNavComponent {
  items: Array<any> = [];
  constructor(
    private app: AppService,
  ) {
    app.getSecondaryNav().subscribe((navItems: any) => {
      this.items = navItems;
    })
  }

  isCurrent(item: any) {
    return item.path == window.location.pathname;
  }
}
