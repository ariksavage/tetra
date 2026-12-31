/**
 * Tests the color field: picking a color, and typing one as hex.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldColorComponent } from './field-color.component';

describe('FieldColorComponent', () => {
  let component: FieldColorComponent;
  let fixture: ComponentFixture<FieldColorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldColorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FieldColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /** Changes an input the way a visitor does: type, then leave it. */
  const enter = (selector: string, value: string) => {
    const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };

  it('hands over a picked color once', () => {
    const changes: string[] = [];
    component.modelChange.subscribe(value => changes.push(value));
    enter('input.picker', '#336699');
    expect(changes).toEqual(['#336699']);
  });

  it('hands over a color typed as hex', () => {
    const changes: string[] = [];
    component.modelChange.subscribe(value => changes.push(value));
    enter('input.hex', '#abcdef');
    expect(changes).toEqual(['#abcdef']);
  });

  it('reports Enter in the hex input', () => {
    const entered = jest.fn();
    component.onEnter.subscribe(entered);
    fixture.nativeElement.querySelector('input.hex').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(entered).toHaveBeenCalledTimes(1);
  });
});
