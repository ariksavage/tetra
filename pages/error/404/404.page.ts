/**
 * The page shown when an address leads nowhere, or something went wrong.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2026-12-30 by Arik Savage
 */
import { Component, ChangeDetectionStrategy } from '@angular/core';

import { Page } from '@tetra/pages/page/page.component';

@Component({
    selector: 'error-404',
    imports: [],
    templateUrl: './404.page.html',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class ErrorPageComponent extends Page {
  public override title = '404: Error';
  protected override requiresLogin = false;
  public errorMessage: string = '';

  override onLoad() {
    this.errorService.getError().subscribe((message: string) => {
      this.errorMessage = message;
    });
  }
}
