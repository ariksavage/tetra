/**
 * The cookies page: every cookie the app sets (its cookie policy,
 * classes/cookie-policy), grouped by category, and a choice for each optional
 * category. The cookie banner links here and stays away from this page.
 *
 * @author   Arik Savage
 * @since    2026-12-26
 * @modified 2027-01-01 by Arik Savage
 */
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';

import { Page } from '@tetra/pages/page/page.component';
import { ConsentService } from '@tetra/services/consent.service';
import { CookieCategory, CookieInfo } from '@tetra/classes/cookie-policy';
import { AppLayoutComponent } from '@components/app-layout/app-layout.component';

@Component({
    selector: 'cookies-page',
    imports: [AppLayoutComponent],
    templateUrl: './cookies.page.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './cookies.page.scss'
})
export class CookiesPageComponent extends Page {
  public override title = 'Cookies';
  protected override requiresLogin = false;

  private consent = inject(ConsentService);

  categories: Array<CookieCategory> = this.consent.categories();
  optional: Array<CookieCategory> = this.consent.optionalCategories();
  choices: { [id: string]: boolean } = this.consent.choices();
  saved: boolean = false;

  cookiesIn(category: string): Array<CookieInfo> {
    return this.consent.policy.cookies.filter(cookie => cookie.category === category);
  }

  /** Nothing is kept until the choices are saved. */
  choose(category: string, event: Event) {
    this.choices[category] = (event.target as HTMLInputElement).checked;
  }

  onSubmit(event: Event) {
    // The choices are saved here in the app; the browser would load the page again.
    event.preventDefault();
    this.save();
  }

  save() {
    this.consent.save(this.choices);
    this.choices = this.consent.choices();
    this.saved = true;
  }
}
