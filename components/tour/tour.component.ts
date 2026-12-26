import { Component, ChangeDetectionStrategy, ChangeDetectorRef, ElementRef, NgZone, ViewChild, inject } from '@angular/core';
import { NgClass, NgComponentOutlet } from '@angular/common';

import { TourStep } from '@tetra/classes/tour';
import { TourService, TourState } from '@tetra/services/tour.service';

/** Space between the card and its target, room for the arrow */
const GAP = 16;
/** The card never comes closer than this to the screen's edge */
const EDGE = 16;
/** Space around the target inside the spotlight */
const PAD = 6;

type Placement = 'centered' | 'right' | 'left' | 'below' | 'above' | 'docked-bottom' | 'docked-top';

/**
 * Draws the page tour (services/tour.service): the page dims except the
 * target, which stays usable, and a card points at it from beside, below or
 * above, whichever has room. A step without a target sits in the middle of the
 * screen. On a phone with no room around the target, the card docks to the
 * top or bottom of the screen, away from it.
 *
 * Everything is fixed to the screen and follows the target as the page (or
 * a panel inside it) scrolls or changes size.
 *
 * Esc or a click on the dimmed page closes it; focus goes to each card's
 * title, and back to where it was when the tour closes.
 *
 * Usage, once, in the app's root template: <div class="tour"></div>
 */
@Component({
    selector: '.tour',
    imports: [NgClass, NgComponentOutlet],
    templateUrl: './tour.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './tour.component.scss'
})
export class TourComponent {
  private tours = inject(TourService);
  private cdRef = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  @ViewChild('card') card?: ElementRef<HTMLElement>;
  @ViewChild('title') title?: ElementRef<HTMLElement>;

  state: TourState | null = null;
  placement: Placement = 'centered';
  cardTop: number | null = null;
  cardLeft: number | null = null;
  arrowOffset: number = 24;
  hole: { top: number, left: number, width: number, height: number } | null = null;
  clip: string = 'none';

  private returnFocus: HTMLElement | null = null;
  private frame = 0;
  private resizeObserver: ResizeObserver | null = null;
  private onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      this.zone.run(() => this.close());
    }
  };
  private onMove = () => this.schedule();

  constructor() {
    this.tours.current().subscribe(state => this.update(state));
  }

  step(): TourStep | null {
    return this.state ? this.state.steps[this.state.index] : null;
  }

  last(): boolean {
    return !!this.state && this.state.index === this.state.steps.length - 1;
  }

  heading(): string {
    const title = this.step()?.title || '';
    return typeof title === 'function' ? title() : title;
  }

  paragraphs(): Array<string> {
    return (this.step()?.text || []).map(p => typeof p === 'function' ? p() : p);
  }

  next() {
    this.tours.next();
  }

  back() {
    this.tours.back();
  }

  close() {
    this.tours.close();
  }

  private update(state: TourState | null) {
    const opening = !this.state && state;
    const closing = this.state && !state;
    this.state = state;

    if (opening) {
      this.returnFocus = document.activeElement as HTMLElement | null;
      document.addEventListener('keydown', this.onKeydown);
      this.zone.runOutsideAngular(() => {
        window.addEventListener('resize', this.onMove);
        // Capture: panels that scroll inside the page move the target too.
        document.addEventListener('scroll', this.onMove, { capture: true, passive: true });
        // A sliding panel moves its contents without resizing anything.
        document.addEventListener('transitionend', this.onMove, true);
        if (window.ResizeObserver) {
          this.resizeObserver = new ResizeObserver(this.onMove);
          this.resizeObserver.observe(document.body);
        }
      });
    }
    if (closing) {
      this.teardown();
    }
    if (!state) {
      this.hole = null;
      this.cdRef.markForCheck();
      return;
    }

    // Render the new card where it was, then measure it and place it.
    this.cdRef.detectChanges();
    if (state.target) {
      this.scrollTo(state.target);
    }
    this.position();
    this.title?.nativeElement.focus({ preventScroll: true });
  }

  private teardown() {
    document.removeEventListener('keydown', this.onKeydown);
    window.removeEventListener('resize', this.onMove);
    document.removeEventListener('scroll', this.onMove, { capture: true });
    document.removeEventListener('transitionend', this.onMove, true);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    cancelAnimationFrame(this.frame);
    if (this.returnFocus && this.returnFocus.isConnected) {
      this.returnFocus.focus({ preventScroll: true });
    }
    this.returnFocus = null;
  }

  private schedule() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      this.position();
      this.cdRef.detectChanges();
    });
  }

  /**
   * Bring the target into view, clear of a sticky header: centred if it fits
   * in half the screen (leaving room for the card above or below it),
   * otherwise its top.
   */
  private scrollTo(target: Element) {
    const header = document.querySelector('.site-header, header') as HTMLElement | null;
    const headerHeight = header && getComputedStyle(header).position.match(/sticky|fixed/) ? header.offsetHeight : 0;
    const rect = target.getBoundingClientRect();
    const room = window.innerHeight - headerHeight;
    const visible = rect.top >= headerHeight + EDGE && rect.bottom <= window.innerHeight - EDGE;
    if (visible && rect.height < room / 2) {
      return;
    }
    const element = target as HTMLElement;
    const margin = element.style.scrollMarginTop;
    element.style.scrollMarginTop = (headerHeight + EDGE) + 'px';
    element.scrollIntoView({
      block: rect.height < room / 2 ? 'center' : 'start',
      inline: 'nearest',
      behavior: this.reducedMotion() ? 'auto' : 'smooth'
    });
    element.style.scrollMarginTop = margin;
  }

  private reducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Place the spotlight and the card around the target's current position */
  private position() {
    const state = this.state;
    const card = this.card?.nativeElement;
    if (!state || !card) {
      return;
    }
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const width = card.offsetWidth;
    const height = card.offsetHeight;

    if (!state.target || !state.target.isConnected) {
      this.hole = null;
      this.clip = 'none';
      this.placement = 'centered';
      this.cardTop = Math.max(EDGE, (vh - height) / 2);
      this.cardLeft = Math.max(EDGE, (vw - width) / 2);
      return;
    }

    const rect = state.target.getBoundingClientRect();
    const hole = {
      top: rect.top - PAD,
      left: rect.left - PAD,
      width: rect.width + PAD * 2,
      height: rect.height + PAD * 2
    };
    const bottom = hole.top + hole.height;
    const right = hole.left + hole.width;
    this.hole = hole;
    // The dimmed page with a hole for the target: clicks go through the hole.
    this.clip = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, `
      + `${hole.left}px ${hole.top}px, ${right}px ${hole.top}px, ${right}px ${bottom}px, ${hole.left}px ${bottom}px, ${hole.left}px ${hole.top}px)`;

    const clampTop = (top: number) => Math.max(EDGE, Math.min(top, vh - height - EDGE));
    const clampLeft = (left: number) => Math.max(EDGE, Math.min(left, vw - width - EDGE));
    // Where the arrow points: level with the target's top part, or its middle if short.
    const pointY = Math.max(hole.top, 0) + Math.min(hole.height / 2, 28);
    const pointX = Math.max(hole.left, 0) + Math.min(hole.width / 2, 40);

    if (vw - right >= width + GAP + EDGE) {
      this.placement = 'right';
      this.cardLeft = right + GAP;
      this.cardTop = clampTop(pointY - 28);
      this.arrowOffset = pointY - this.cardTop;
    } else if (hole.left >= width + GAP + EDGE) {
      this.placement = 'left';
      this.cardLeft = hole.left - GAP - width;
      this.cardTop = clampTop(pointY - 28);
      this.arrowOffset = pointY - this.cardTop;
    } else if (vh - bottom >= height + GAP + EDGE) {
      this.placement = 'below';
      this.cardTop = bottom + GAP;
      this.cardLeft = clampLeft(hole.left);
      this.arrowOffset = pointX - this.cardLeft;
    } else if (hole.top >= height + GAP + EDGE) {
      this.placement = 'above';
      this.cardTop = hole.top - GAP - height;
      this.cardLeft = clampLeft(hole.left);
      this.arrowOffset = pointX - this.cardLeft;
    } else {
      // No room around it: dock at the screen edge furthest from the target.
      const targetMiddle = hole.top + hole.height / 2;
      this.placement = targetMiddle > vh / 2 ? 'docked-top' : 'docked-bottom';
      this.cardLeft = clampLeft((vw - width) / 2);
      this.cardTop = this.placement === 'docked-top' ? EDGE : vh - height - EDGE;
    }
    const along = this.placement === 'right' || this.placement === 'left' ? height : width;
    this.arrowOffset = Math.max(18, Math.min(this.arrowOffset, along - 18));
  }

  ngOnDestroy() {
    if (this.state) {
      this.teardown();
    }
  }
}
