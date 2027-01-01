/**
 * Tests the filtered list: it says when it is loading and shows what arrived.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilteredListComponent } from './filtered-list.component';

/** A page that holds the list, as an app would. */
@Component({
  standalone: true,
  imports: [FilteredListComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div class="filtered-list" [(pagination)]="pagination" (load)="load($event)"></div>',
})
class ListPage {
  pagination: any = { first_page: 1, current_page: 1, next_page: 2, last_page: 3, per_page: 20, total_results: 60 };
  loads: number[] = [];

  load(page: number) {
    this.loads.push(page);
  }
}

describe('FilteredListComponent', () => {
  let component: FilteredListComponent;
  let fixture: ComponentFixture<FilteredListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilteredListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilteredListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('says it is loading after the page changes, then stops', async () => {
    const page = TestBed.createComponent(ListPage);
    const wait = () => new Promise(resolve => setTimeout(resolve, 150));
    const loading = () => page.nativeElement.querySelector('.loading');
    page.detectChanges();
    await wait();
    page.componentInstance.pagination = { ...page.componentInstance.pagination, loading: false };
    page.detectChanges();
    expect(loading()).toBeNull();

    page.nativeElement.querySelector('[aria-label^="Next page"]').click();
    page.detectChanges();
    // Let the form controls settle first, as they would on a real page
    await new Promise(resolve => setTimeout(resolve, 0));
    page.detectChanges();
    await wait();
    page.detectChanges();
    expect(loading()).not.toBeNull();
    expect(page.componentInstance.loads.length).toBe(2);

    page.componentInstance.pagination = { ...page.componentInstance.pagination, loading: false };
    page.detectChanges();
    expect(loading()).toBeNull();
  });
});
