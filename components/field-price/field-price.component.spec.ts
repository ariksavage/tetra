/**
 * Tests the price field: rounding, an empty price, focus and Enter.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldPriceComponent } from './field-price.component';

describe('FieldPriceComponent', () => {
  let component: FieldPriceComponent;
  let fixture: ComponentFixture<FieldPriceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldPriceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FieldPriceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const input = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;

  /** Changes the price the way a visitor does: type, then leave the field. */
  const enter = (value: string) => {
    input().value = value;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    input().dispatchEvent(new Event('change', { bubbles: true }));
  };

  it('rounds a changed price to two decimals', () => {
    const changes: any[] = [];
    component.modelChange.subscribe(value => changes.push(value));
    enter('3.456');
    expect(changes).toEqual(['3.46']);
  });

  it('hands over nothing, not "NaN", when the price is cleared', () => {
    const changes: any[] = [];
    component.model = '3.46';
    component.modelChange.subscribe(value => changes.push(value));
    enter('');
    expect(changes).toEqual([null]);
  });

  it('reports focus, blur and Enter', () => {
    const events: string[] = [];
    component.onFocus.subscribe(() => events.push('focus'));
    component.onBlur.subscribe(() => events.push('blur'));
    component.onEnter.subscribe(() => events.push('enter'));
    input().dispatchEvent(new Event('focus'));
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    input().dispatchEvent(new Event('blur'));
    expect(events).toEqual(['focus', 'enter', 'blur']);
  });
});
