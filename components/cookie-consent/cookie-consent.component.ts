import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { ConsentService } from '@tetra/services/consent.service';

/**
 * The cookie banner: asks about the optional cookie categories in the app's
 * cookie policy until the visitor has decided on every one. "Allow all" or
 * "Necessary only" answer in place; the link goes to the Cookies page
 * (pages/cookies), which lists every cookie and has a choice per category.
 * It stays away from the Cookies page itself, which has its own form.
 *
 * Usage, once, in the app's root template:
 * <div class="cookie-consent" message="Thyme would like to use a cookie to remember…"></div>
 */
@Component({
    selector: '.cookie-consent',
    imports: [RouterLink],
    templateUrl: './cookie-consent.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './cookie-consent.component.scss'
})
export class CookieConsentComponent {
  /**
   * What the optional cookies are used for. Without it, the banner names the
   * optional categories.
   */
  @Input() message: string = '';

  /** Where the Cookies page is */
  @Input() cookiesPath: string = '/cookies';

  open: boolean = false;
  onCookiesPage: boolean = false;

  private router = inject(Router, { optional: true });

  constructor(
    private consent: ConsentService,
    private cdRef: ChangeDetectorRef
  ) {
    this.consent.isOpen().subscribe((open: boolean) => {
      this.open = open;
      this.cdRef.markForCheck();
    });
    this.router?.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
      this.onCookiesPage = (this.router?.url || '').split(/[?#]/)[0] === this.cookiesPath;
      this.cdRef.markForCheck();
    });
  }

  text(): string {
    if (this.message) {
      return this.message;
    }
    const labels = this.consent.optionalCategories().map(category => category.label.toLowerCase());
    const last = labels.pop();
    const list = labels.length ? labels.join(', ') + ' and ' + last : last;
    return `Besides the cookies this site needs to work, it would like to use some for ${list}.`;
  }

  accept() {
    this.consent.accept();
  }

  decline() {
    this.consent.decline();
  }
}
