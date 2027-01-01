/**
 * Tests for the popup: closing it with Escape.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2027-01-01 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupComponent } from './popup.component';

describe('PopupComponent', () => {
  let component: PopupComponent;
  let fixture: ComponentFixture<PopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Escape', () => {
    const button = (): HTMLElement => fixture.nativeElement.querySelector('.toggle-btn');
    const isOpen = () => fixture.nativeElement.querySelector('.popup-window').classList.contains('show');
    const pressEscape = () => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
    };
    let closed: jest.Mock;

    beforeEach(() => {
      closed = jest.fn();
      component.onClose.subscribe(closed);
      document.body.appendChild(fixture.nativeElement);
    });

    afterEach(() => fixture.nativeElement.remove());

    it('closes an open popup and gives the focus back to its button', () => {
      button().click();
      fixture.detectChanges();
      expect(isOpen()).toBe(true);
      fixture.nativeElement.querySelector('.close-btn').focus();
      pressEscape();
      expect(isOpen()).toBe(false);
      expect(closed).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(button());
    });

    it('does nothing while the popup is closed', () => {
      pressEscape();
      expect(isOpen()).toBe(false);
      expect(closed).not.toHaveBeenCalled();
    });
  });
});
