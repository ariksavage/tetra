import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationStart, Router } from '@angular/router';
import { BehaviorSubject, Observable, filter, firstValueFrom } from 'rxjs';

import { TOUR_CONFIG, TourStep } from '@tetra/classes/tour';
import { ConsentService } from '@tetra/services/consent.service';
import { CookiesService } from '@tetra/services/cookies.service';
import { PreferencesService } from '@tetra/services/preferences.service';
import { UserService } from '@tetra/services/user.service';

/** The tour on screen: its steps and which one is showing */
export interface TourState {
  key: string;
  steps: Array<TourStep>;
  index: number;
  /** The current step's target, or null for a centred card */
  target: Element | null;
}

/**
 * Page tours: a few cards, each pointing at part of the page, shown the first
 * time someone opens it.
 *
 * A page offers its tour once its content has loaded:
 *
 *   this.tours.offer('recipes', recipesTour(this));
 *
 * It starts on its own unless this visitor has seen it: logged in users are
 * remembered on their account (a user preference), anonymous visitors with a
 * cookie per tour. Both are set when the tour starts, so skipping it counts.
 * ?tour=1 shows it regardless, and replay() (the "Page tour" button,
 * components/tour/tour-replay) shows it again any time.
 *
 * The first tour anyone sees opens with the app's welcome card (TourConfig.welcome).
 * It waits for the cookie banner to be answered so the two never stack.
 * components/tour draws it; put <div class="tour"></div> once in the app's root.
 */
@Injectable({
  providedIn: 'root'
})
export class TourService {
  private config = inject(TOUR_CONFIG);
  private consent = inject(ConsentService);
  private cookies = inject(CookiesService);
  private preferences = inject(PreferencesService);
  private userService = inject(UserService);
  private router = inject(Router, { optional: true });
  private browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** The current page's tour, if it has one */
  private offered: { key: string, steps: Array<TourStep> } | null = null;
  private available = new BehaviorSubject<boolean>(false);
  private state = new BehaviorSubject<TourState | null>(null);
  /** Counts shows, so a step that's still getting ready can tell it's been overtaken */
  private showing = 0;

  constructor() {
    this.router?.events.pipe(filter(event => event instanceof NavigationStart)).subscribe(() => {
      this.offered = null;
      this.available.next(false);
      this.close();
    });
  }

  /** Whether the current page has a tour (for the replay button) */
  isAvailable(): Observable<boolean> {
    return this.available.asObservable();
  }

  /** The tour on screen, or null */
  current(): Observable<TourState | null> {
    return this.state.asObservable();
  }

  /**
   * The page's tour, once the page is ready for it. Shows it if this visitor
   * hasn't seen it yet (or the address has ?tour=1). Offering the same tour
   * again, eg. after more of the page loads, does nothing.
   */
  async offer(key: string, steps: Array<TourStep>): Promise<void> {
    if (!this.browser || this.offered?.key === key) {
      return;
    }
    const offer = { key, steps };
    this.offered = offer;
    this.available.next(true);

    const forced = new URLSearchParams(window.location.search).get(this.config.queryParam) === '1';
    if (this.loggedIn()) {
      await this.preferences.ready();
    }
    if (!forced && this.seen(key)) {
      return;
    }
    // The cookie banner first; then fonts, which move things as they arrive.
    await firstValueFrom(this.consent.isOpen().pipe(filter(open => !open)));
    if (typeof document !== 'undefined' && document.fonts) {
      await document.fonts.ready;
    }
    await this.settle(); // The page's newly loaded content renders
    if (this.offered !== offer || this.state.value) {
      return; // Navigated away, or a tour is already up, meanwhile
    }
    const first = !this.anySeen();
    this.markSeen(key);
    const welcome = first && this.config.welcome ? [this.config.welcome] : [];
    this.start(key, [...welcome, ...steps]);
  }

  /** Show the current page's tour again */
  replay() {
    if (this.offered) {
      this.start(this.offered.key, this.offered.steps);
    }
  }

  /** Whether this visitor has seen this tour */
  seen(key: string): boolean {
    return !!this.cookies.read(this.config.cookiePrefix + key)
      || !!this.preferences.get(this.config.preferencePrefix + key, false);
  }

  /** Whether this visitor has seen any tour */
  anySeen(): boolean {
    const cookie = new RegExp('(?:^|;\\s*)' + this.config.cookiePrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return cookie.test(document.cookie)
      || this.preferences.keys().some(name => name.startsWith(this.config.preferencePrefix) && this.preferences.get(name));
  }

  /** Remember this tour as seen: on the account if logged in, otherwise in a cookie */
  markSeen(key: string) {
    if (this.loggedIn()) {
      this.preferences.set(this.config.preferencePrefix + key, true);
      return;
    }
    // A necessary cookie: without it the tour would come back on every visit.
    const secure = window.location.protocol === 'https:' ? '; secure' : '';
    document.cookie = this.config.cookiePrefix + key + '=seen; path=/; max-age=' + (this.config.cookieDays * 86400) + '; samesite=lax' + secure;
  }

  /** Show a tour from its first step, whether or not it's been seen */
  start(key: string, steps: Array<TourStep>) {
    const included = steps.filter(step =>
      (!step.when || step.when())
      && (!step.target || step.optional || step.before || this.resolve(step))
    );
    if (!included.length) {
      return;
    }
    this.close();
    this.show({ key, steps: included, index: 0, target: null }, 0);
  }

  next() {
    const state = this.state.value;
    if (!state) {
      return;
    }
    if (state.index < state.steps.length - 1) {
      this.show(state, state.index + 1);
    } else {
      this.close();
    }
  }

  back() {
    const state = this.state.value;
    if (state && state.index > 0) {
      this.show(state, state.index - 1, -1);
    }
  }

  close() {
    this.showing++;
    if (this.state.value) {
      this.state.next(null);
    }
  }

  /**
   * Get the page ready for a step, find its target and show it. A step whose
   * target still isn't there is dropped, and the next one in the same
   * direction shows instead.
   */
  private async show(state: TourState, index: number, direction: 1 | -1 = 1) {
    const run = ++this.showing;
    let steps = state.steps;
    while (index >= 0 && index < steps.length) {
      const step = steps[index];
      if (step.before) {
        await step.before();
        await this.settle();
        await this.transitions();
        if (run !== this.showing) {
          return;
        }
      }
      const target = this.resolve(step);
      if (target || !step.target || step.optional) {
        this.state.next({ key: state.key, steps, index, target });
        return;
      }
      steps = steps.filter(s => s !== step);
      if (direction < 0) {
        index--;
      }
    }
    // Nothing left to show that way
    if (direction > 0 || !steps.length) {
      this.close();
    } else {
      this.show({ ...state, steps }, 0);
    }
  }

  private resolve(step: TourStep): Element | null {
    if (!step.target) {
      return null;
    }
    const target = typeof step.target === 'function' ? step.target() : step.target;
    if (!target) {
      return null;
    }
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element || !element.getClientRects().length) {
      return null; // Not rendered (eg. display: none on this screen size)
    }
    const rect = element.getBoundingClientRect();
    // Collapsed to nothing (eg. a closed panel) counts as missing too.
    return rect.width > 0 && rect.height > 0 ? element : null;
  }

  /**
   * Let the page update: change detection, then the next frame. Frames stop in a
   * background tab, so a short timeout stands in for one.
   */
  private settle(): Promise<void> {
    return new Promise(resolve => setTimeout(() => {
      const timeout = setTimeout(resolve, 100);
      requestAnimationFrame(() => {
        clearTimeout(timeout);
        resolve();
      });
    }, 0));
  }

  /**
   * Wait for the page's running CSS transitions and animations, eg. a panel a
   * step's before() opened, so the card is placed against where things end up.
   * At most a second, for anything that loops.
   */
  private transitions(): Promise<void> {
    const running = typeof document.getAnimations === 'function'
      ? document.getAnimations().filter(animation => animation.playState === 'running')
      : [];
    if (!running.length) {
      return Promise.resolve();
    }
    return Promise.race([
      Promise.all(running.map(animation => animation.finished.catch(() => null))).then(() => undefined),
      new Promise<void>(resolve => setTimeout(resolve, 1000))
    ]);
  }

  private loggedIn(): boolean {
    return !!(this.userService._user && this.userService._user.id);
  }
}
