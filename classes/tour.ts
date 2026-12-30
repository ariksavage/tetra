import { InjectionToken, Provider, Type } from '@angular/core';

/**
 * One card of a page tour (services/tour.service, components/tour).
 */
export interface TourStep {
  /**
   * What the card points at: a CSS selector, or a function returning one (or the
   * element), eg. to point at different things on a phone and a desktop. The first
   * match is spotlit above the dimmed page and stays usable. None: the card sits
   * in the middle of the screen.
   */
  target?: string | (() => string | Element | null | undefined);
  /** The card's heading; a function for wording that depends on the page */
  title: string | (() => string);
  /** Paragraphs. Each may be a function, for wording that depends on the page. Simple HTML is allowed. */
  text: Array<string | (() => string)>;
  /** Only include this step when this is true (checked when the tour starts) */
  when?: () => boolean;
  /**
   * Get the page ready before the card shows, eg. switch to the panel the target
   * is on. Called each time the step is shown, going forward or back.
   */
  before?: () => void | Promise<void>;
  /**
   * Show the step even when the target isn't on the page (centred, with nothing
   * spotlit). Otherwise a step whose target is missing is dropped.
   */
  optional?: boolean;
  /** Extra content in the card below the text, eg. a working example */
  component?: Type<unknown>;
  inputs?: Record<string, unknown>;
}

export interface TourConfig {
  /**
   * Name prefix of the cookies that remember which tours an anonymous visitor
   * has seen: one per tour, eg. "thyme_tour_recipes". List it in the app's
   * cookie policy as a necessary cookie with prefix: true.
   */
  cookiePrefix: string;
  /** Days the cookie is kept */
  cookieDays: number;
  /**
   * Prefix of the user preferences that remember which tours a logged in user
   * has seen, so it follows their account to other devices.
   */
  preferencePrefix: string;
  /**
   * A card added to the start of whichever tour a visitor sees first, and to no
   * other tour.
   */
  welcome: TourStep | null;
  /** ?tour=1 on a page shows its tour even if it's been seen */
  queryParam: string;
}

export const DEFAULT_TOUR_CONFIG: TourConfig = {
  cookiePrefix: 'tour_',
  cookieDays: 365,
  preferencePrefix: 'tour_',
  welcome: null,
  queryParam: 'tour',
};

export const TOUR_CONFIG = new InjectionToken<TourConfig>('TOUR_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_TOUR_CONFIG,
});

/** The app's tour settings, over Tetra's defaults */
export function provideTours(config: Partial<TourConfig>): Provider {
  return { provide: TOUR_CONFIG, useValue: { ...DEFAULT_TOUR_CONFIG, ...config } };
}
