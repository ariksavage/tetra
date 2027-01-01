/**
 * Tests for the radio buttons field: one named group, and one change for each choice.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2027-01-01 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldRadiosComponent } from './field-radios.component';

describe('FieldRadiosComponent', () => {
  let component: FieldRadiosComponent;
  let fixture: ComponentFixture<FieldRadiosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldRadiosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FieldRadiosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('with options', () => {
    const radios = (): HTMLInputElement[] => [...fixture.nativeElement.querySelectorAll('input[type="radio"]')];
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      // Longer than a field waits before it hands over a change
      await new Promise((resolve) => setTimeout(resolve, 150));
      fixture.detectChanges();
    };
    let changes: string[];

    beforeEach(async () => {
      changes = [];
      component.modelChange.subscribe((value) => changes.push(value));
      fixture.componentRef.setInput('label', 'Status');
      fixture.componentRef.setInput('options', ['Active', 'Inactive']);
      fixture.componentRef.setInput('model', 'Active');
      await settle();
    });

    it('is a group named by its label', () => {
      const group = fixture.nativeElement.querySelector('fieldset');
      expect(group.querySelector('legend').textContent).toBe('Status');
      expect(radios().every((radio) => group.contains(radio))).toBe(true);
    });

    it('shows which option is chosen', () => {
      expect(radios().map((radio) => radio.checked)).toEqual([true, false]);
    });

    it('hands over an option once when its text is clicked', async () => {
      fixture.nativeElement.querySelectorAll('.option label')[1].click();
      await settle();
      expect(changes).toEqual(['Inactive']);
      expect(radios().map((radio) => radio.checked)).toEqual([false, true]);
    });

    // An arrow key changes a radio without a click on its label.
    it('hands over an option chosen without the mouse', async () => {
      radios()[1].checked = true;
      radios()[1].dispatchEvent(new Event('change', { bubbles: true }));
      await settle();
      expect(changes).toEqual(['Inactive']);
    });

    it('does not share its group with another field that has the same label', () => {
      const other = TestBed.createComponent(FieldRadiosComponent);
      other.componentRef.setInput('label', 'Status');
      other.componentRef.setInput('options', ['Active']);
      other.detectChanges();
      expect(other.nativeElement.querySelector('input').name).not.toBe(radios()[0].name);
    });
  });
});
