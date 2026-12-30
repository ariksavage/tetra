import { Injectable, inject } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { CookiesService } from '@tetra/services/cookies.service';
import { COOKIE_POLICY, CookieCategory, CookieInfo, OPTIONAL_COOKIES } from '@tetra/classes/cookie-policy';

/**
 * accepted: every optional category; declined: none; custom: some.
 * null: the visitor hasn't decided on every optional category yet.
 */
export type ConsentStatus = 'accepted' | 'declined' | 'custom' | null;

/**
 * Cookie consent (opt-in), by category.
 *
 * The categories and cookies are the app's cookie policy (classes/cookie-policy,
 * provideCookiePolicy). Cookies in a required category, such as the login, the
 * consent choice itself and other "remember what I did here" cookies, are always
 * allowed. Any other category needs the visitor's say-so; until they answer, they
 * are treated as having declined it.
 *
 * The choice is stored as a query string, eg. "preferences=1&analytics=0". The
 * older "accepted" / "declined" values are read as all or none.
 */
@Injectable({
  providedIn: 'root'
})
export class ConsentService {
  /**
   * Name of the cookie that remembers the visitor's choice
   */
  private cookieName: string = 'cookie_consent';

  /**
   * Days before the visitor is asked again
   */
  private days: number = 180;

  readonly policy = inject(COOKIE_POLICY);

  private _optionalCookies: Array<string> = [];

  /**
   * Extra optional cookie names, beyond those in the cookie policy.
   * They are only allowed once every optional category is.
   * @deprecated List cookies in the app's cookie policy instead.
   */
  get optionalCookies(): Array<string> {
    return this._optionalCookies;
  }

  set optionalCookies(names: Array<string>) {
    this._optionalCookies = names;
    this.enforce();
    this.open.next(this.pending()); // There may be something to ask about now
  }

  private open = new BehaviorSubject<boolean>(false);
  private changed = new BehaviorSubject<number>(0);

  constructor(private cookies: CookiesService) {
    this.open.next(this.pending());
    this.enforce();
  }

  /**
   * Every category. An app that only lists optionalCookies, with no optional
   * category in its policy, gets one for them, so its visitors are still asked.
   */
  categories(): Array<CookieCategory> {
    const categories = this.policy.categories;
    const unasked = this._optionalCookies.length > 0 && categories.every(category => category.required);
    return unasked ? [...categories, OPTIONAL_COOKIES] : categories;
  }

  /** The categories that need the visitor's say-so */
  optionalCategories(): Array<CookieCategory> {
    return this.categories().filter(category => !category.required);
  }

  /**
   * The visitor's decisions so far, as { category id: allowed }, for categories
   * that still exist.
   */
  choices(): { [id: string]: boolean } {
    const value = this.cookies.read(this.cookieName);
    const optional = this.optionalCategories().map(category => category.id);
    const choices: { [id: string]: boolean } = {};
    if (value === 'accepted' || value === 'declined') {
      optional.forEach(id => choices[id] = value === 'accepted');
      return choices;
    }
    const stored = new URLSearchParams(value || '');
    optional.forEach(id => {
      if (stored.has(id)) {
        choices[id] = stored.get(id) === '1';
      }
    });
    return choices;
  }

  /** Whether there's an optional category the visitor hasn't decided on */
  pending(): boolean {
    return Object.keys(this.choices()).length < this.optionalCategories().length;
  }

  /**
   * The visitor's choice overall, or null if they haven't decided on everything yet.
   * With nothing optional to ask about, nothing optional is allowed: declined.
   */
  status(): ConsentStatus {
    if (this.pending()) {
      return null;
    }
    const values = Object.values(this.choices());
    if (values.length && values.every(Boolean)) {
      return 'accepted';
    }
    return values.some(Boolean) ? 'custom' : 'declined';
  }

  /**
   * True if cookies in this category may be set. With no category: true only if
   * every optional category is allowed.
   */
  allowed(category?: string): boolean {
    if (category) {
      const known = this.categories().find(c => c.id === category);
      if (known && known.required) {
        return true;
      }
      return this.choices()[category] ?? false;
    }
    return this.status() === 'accepted';
  }

  /** The policy's entry for this cookie, by name or name prefix */
  cookieInfo(name: string): CookieInfo | undefined {
    return this.policy.cookies.find(cookie => cookie.prefix ? name.startsWith(cookie.name) : cookie.name === name);
  }

  /** True if this cookie may be set now */
  cookieAllowed(name: string): boolean {
    const info = this.cookieInfo(name);
    return info ? this.allowed(info.category) : this.allowed();
  }

  /** Allow every optional category */
  accept() {
    this.save(Object.fromEntries(this.optionalCategories().map(category => [category.id, true])));
  }

  /** Necessary cookies only */
  decline() {
    this.save({});
  }

  /**
   * Store a decision for every optional category (missing means no), remove
   * cookies that are no longer allowed, and close the banner.
   */
  save(choices: { [id: string]: boolean }) {
    const stored = new URLSearchParams();
    this.optionalCategories().forEach(category => stored.set(category.id, choices[category.id] ? '1' : '0'));
    this.cookies.set(this.cookieName, encodeURIComponent(stored.toString()), this.days);
    this.enforce();
    this.open.next(false);
    this.changed.next(this.changed.value + 1);
  }

  /**
   * Remove optional cookies the visitor hasn't allowed, including every one of a
   * family listed by prefix. Cookies the app hasn't listed are left alone.
   */
  enforce() {
    this.cookies.names()
      .filter(name => this.cookieInfo(name) || this._optionalCookies.includes(name))
      .filter(name => !this.cookieAllowed(name))
      .forEach(name => this.cookies.delete(name));
  }

  /**
   * Set an optional cookie, only if the visitor has allowed its category.
   * @return boolean True if the cookie was set
   */
  setOptional(name: string, value: any, days: number = 30): boolean {
    if (!this.cookieAllowed(name)) {
      return false;
    }
    this.cookies.set(name, value, days);
    return true;
  }

  /**
   * Show the consent banner again so the visitor can change their choice.
   */
  review() {
    this.open.next(true);
  }

  /** Hide the banner without changing anything, eg. on the Cookies page */
  close() {
    this.open.next(false);
  }

  /**
   * Whether the consent banner should be showing.
   */
  isOpen(): Observable<boolean> {
    return this.open.asObservable();
  }

  /** Emits whenever the choice is saved */
  changes(): Observable<number> {
    return this.changed.asObservable();
  }
}
