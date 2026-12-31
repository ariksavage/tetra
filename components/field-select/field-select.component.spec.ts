/**
 * Tests the select field: choosing an option hands over its value.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldSelectComponent } from './field-select.component';

describe('FieldSelectComponent', () => {
  let component: FieldSelectComponent;
  let fixture: ComponentFixture<FieldSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldSelectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FieldSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('hands over the chosen option', () => {
    const changes: string[] = [];
    fixture.componentRef.setInput('options', ['Bake', 'Boil']);
    fixture.detectChanges();
    component.modelChange.subscribe(value => changes.push(value));
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    select.value = select.options[1].value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes).toEqual(['Boil']);
  });
});
