/**
 * Tests the multi-select field: its list opens and closes with the focus.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2026-12-30 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldMultiSelectComponent } from './field-multi-select.component';

describe('FieldMultiSelectComponent', () => {
  let component: FieldMultiSelectComponent;
  let fixture: ComponentFixture<FieldMultiSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldMultiSelectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FieldMultiSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closes its list when the focus leaves', async () => {
    fixture.componentRef.setInput('items', ['Admin', 'Editor']);
    fixture.componentRef.setInput('titleFunc', (item: string) => item);
    const input = fixture.nativeElement.querySelector('input');
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.option').length).toBe(2);
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 30));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.options')).toBeNull();
  });
});
