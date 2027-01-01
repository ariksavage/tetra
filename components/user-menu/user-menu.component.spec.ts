/**
 * Tests for the account menu: how it opens, and every way it closes.
 * How it is hidden depends on its styles, which these tests do not load.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2027-01-01 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserService } from '@tetra/services/user.service';
import { mockUserService } from '@tetra/services/user.service.mock';
import { UserMenuComponent } from './user-menu.component';

describe('UserMenuComponent', () => {
  let fixture: ComponentFixture<UserMenuComponent>;
  let element: HTMLElement;

  const find = (selector: string) => element.querySelector<HTMLElement>(selector)!;
  const isOpen = () => find('.dropdown').classList.contains('open');
  const send = (target: Element, event: Event) => {
    target.dispatchEvent(event);
    fixture.detectChanges();
  };
  const click = (selector: string) => send(find(selector), new MouseEvent('click', { bubbles: true, cancelable: true }));
  const pressEscape = () => send(document.activeElement!, new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: UserService, useValue: mockUserService }
      ]
    });
    fixture = TestBed.createComponent(UserMenuComponent);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    fixture.detectChanges();
  });

  afterEach(() => element.remove());

  it('opens and closes from its button', () => {
    click('.toggle');
    expect(isOpen()).toBe(true);
    click('.toggle');
    expect(isOpen()).toBe(false);
  });

  // Hovering shows it as well, so closing has to win over the pointer.
  it('closes from its button while the pointer is still over it', () => {
    send(element, new MouseEvent('mouseenter'));
    click('.toggle');
    click('.toggle');
    expect(element.classList).toContain('dismissed');
  });

  it('closes when one of its links is followed', () => {
    click('.toggle');
    click('.dropdown-link');
    expect(isOpen()).toBe(false);
  });

  it('closes with Escape and gives the focus back to its button', () => {
    click('.toggle');
    find('.dropdown-link').focus();
    pressEscape();
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(find('.toggle'));
  });

  it('leaves the focus where it is when Escape is pressed and the menu is closed', () => {
    const field = document.body.appendChild(document.createElement('input'));
    field.focus();
    pressEscape();
    expect(document.activeElement).toBe(field);
    field.remove();
  });

  // Hovering shows the menu too, so once closed it must stay closed under the pointer.
  it('stays closed after Escape until the pointer comes back', () => {
    click('.toggle');
    pressEscape();
    expect(element.classList).toContain('dismissed');
    send(element, new MouseEvent('mouseenter'));
    expect(element.classList).not.toContain('dismissed');
  });

  it('opens from its button again straight after Escape', () => {
    click('.toggle');
    pressEscape();
    click('.toggle');
    expect(isOpen()).toBe(true);
    expect(element.classList).not.toContain('dismissed');
  });
});
