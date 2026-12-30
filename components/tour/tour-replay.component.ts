import { Component, ChangeDetectionStrategy, ChangeDetectorRef, inject } from '@angular/core';
import { TourService } from '@tetra/services/tour.service';

/**
 * "Page tour" button: shows the current page's tour again. Only there on pages
 * that have one. Below 600px only the icon shows, like the other footer buttons.
 *
 * Usage: <span class="tour-replay"></span>
 */
@Component({
    selector: '.tour-replay',
    imports: [],
    template: `@if (available) {
      <button class="tour-replay-button" type="button" (click)="replay()" title="Show this page’s tour again">
        <i class="fa-solid fa-circle-question" aria-hidden="true"></i>
        <span class="button-label">Page tour</span>
      </button>
    }`,
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: `
      :host { display: inline-block; }
      .tour-replay-button { display: inline-flex; align-items: center; gap: 1ex; }
      @media (width <= 600px) {
        .button-label {
          position: absolute; width: 1px; height: 1px; margin: -1px;
          white-space: nowrap; overflow: hidden; clip-path: inset(50%);
        }
      }
    `
})
export class TourReplayComponent {
  private tours = inject(TourService);
  private cdRef = inject(ChangeDetectorRef);
  available: boolean = false;

  constructor() {
    this.tours.isAvailable().subscribe(available => {
      this.available = available;
      this.cdRef.markForCheck();
    });
  }

  replay() {
    this.tours.replay();
  }
}
