/**
 * Tests the date field: it fills in a date that arrives late.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldDateComponent } from './field-date.component';

describe('FieldDateComponent', () => {
  let component: FieldDateComponent;
  let fixture: ComponentFixture<FieldDateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldDateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FieldDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a date that arrives after it is on the page', async () => {
    fixture.componentRef.setInput('model', '2026-03-14T00:00:00');
    fixture.detectChanges();
    // Let the form controls settle first, as they would on a real page
    await new Promise(resolve => setTimeout(resolve, 0));
    fixture.detectChanges();
    // The field looks for its date every 100ms
    await new Promise(resolve => setTimeout(resolve, 150));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('input.date')?.value).toBe('14');
    expect(fixture.nativeElement.querySelector('input.year')?.value).toBe('2026');
  });
});
