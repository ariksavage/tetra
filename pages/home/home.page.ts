/**
 * A placeholder home page, for an app that has none of its own yet.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2026-12-30 by Arik Savage
 */
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Page } from '@tetra/pages/page/page.component';

@Component({
    selector: 'home-page',
    imports: [RouterLink],
    templateUrl: './home.page.html',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class HomePageComponent extends Page {
  public override title = 'Home';
  protected override requiresLogin = false;
}
