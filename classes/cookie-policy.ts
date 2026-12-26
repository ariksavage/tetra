import { InjectionToken, Provider } from '@angular/core';

/**
 * Every cookie an app sets, grouped into categories: the single list behind
 * the cookie banner (components/cookie-consent) and the Cookies page
 * (pages/cookies), and what ConsentService enforces.
 *
 * "Necessary" cookies are set without asking. Any other category needs the
 * visitor's say-so: the banner shows until they've decided on every one,
 * including categories added after they last answered.
 *
 * An app adds its own with provideCookiePolicy(); Tetra's own cookies (the
 * login, the consent choice) are always listed.
 */
export interface CookieCategory {
  id: string;
  label: string;
  description: string;
  /** Always on: no choice is offered */
  required?: boolean;
}

export interface CookieInfo {
  /** The cookie's name; with prefix, the start of the name of a family of cookies */
  name: string;
  category: string;
  purpose: string;
  /** How long it's kept, eg. "1 year" */
  duration: string;
  /** Who sets it. Defaults to "This site". */
  provider?: string;
  /** A family of cookies sharing this name prefix, eg. one per page */
  prefix?: boolean;
}

export interface CookiePolicy {
  categories: Array<CookieCategory>;
  cookies: Array<CookieInfo>;
}

export const NECESSARY_COOKIES: CookieCategory = {
  id: 'necessary',
  label: 'Necessary',
  description: 'Keep you logged in and remember choices you make here. These are always on.',
  required: true,
};

/** Stands in for an app that lists optionalCookies (ConsentService) but no optional category of its own */
export const OPTIONAL_COOKIES: CookieCategory = {
  id: 'optional',
  label: 'Preferences',
  description: 'Remember what you were doing here.',
};

/** Tetra's own cookies, listed for every app */
export const TETRA_COOKIES: Array<CookieInfo> = [
  {
    name: 'auth_',
    prefix: true,
    category: 'necessary',
    purpose: 'Keeps you logged in. Only set when you log in, and its name ends with this site’s address.',
    duration: 'Until you log out, or the session expires',
  },
  {
    name: 'cookie_consent',
    category: 'necessary',
    purpose: 'Remembers your cookie choices, so you aren’t asked again. Only set once you make one.',
    duration: '6 months',
  },
];

export const COOKIE_POLICY = new InjectionToken<CookiePolicy>('COOKIE_POLICY', {
  providedIn: 'root',
  factory: () => ({ categories: [NECESSARY_COOKIES], cookies: [...TETRA_COOKIES] }),
});

/**
 * The app's cookie categories and cookies, added to Tetra's.
 * A category with the same id as Tetra's (eg. "necessary") replaces it.
 */
export function provideCookiePolicy(policy: Partial<CookiePolicy>): Provider {
  const categories = new Map<string, CookieCategory>([[NECESSARY_COOKIES.id, NECESSARY_COOKIES]]);
  (policy.categories || []).forEach(category => categories.set(category.id, category));
  return {
    provide: COOKIE_POLICY,
    useValue: {
      categories: [...categories.values()],
      cookies: [...TETRA_COOKIES, ...(policy.cookies || [])],
    },
  };
}
