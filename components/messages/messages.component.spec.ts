/**
 * Tests for the messages list: how it opens, and every way it closes.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2027-01-01 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageService } from '@tetra/services/message.service';
import { MessagesComponent } from './messages.component';

describe('MessagesComponent', () => {
  let fixture: ComponentFixture<MessagesComponent>;
  let element: HTMLElement;

  const find = (selector: string) => element.querySelector<HTMLElement>(selector);
  const toggle = () => find('.messages-toggle')!;
  const isOpen = () => find('.messages-inner')!.classList.contains('open');
  const settle = async () => {
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const click = async (target: HTMLElement) => {
    target.click();
    await settle();
  };
  const point = async (type: 'pointerenter' | 'pointerleave', target: HTMLElement, pointerType = 'mouse') => {
    target.dispatchEvent(Object.assign(new Event(type), { pointerType }));
    await settle();
  };
  const wait = async (ms: number) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await settle();
  };
  const press = async (key: string) => {
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await settle();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(MessagesComponent);
    fixture.detectChanges();
    element = fixture.nativeElement;
    document.body.appendChild(element);
    const messages = TestBed.inject(MessageService);
    messages.add('Recipe saved.', '');
    messages.add('Could not save.', 'error');
    await settle();
  });

  afterEach(() => {
    element.remove();
    window.innerWidth = 1024;
  });

  it('opens and closes from its button', async () => {
    await click(toggle());
    expect(isOpen()).toBe(true);
    await click(toggle());
    expect(isOpen()).toBe(false);
  });

  it('closes with Escape and gives the focus back to its button', async () => {
    await click(toggle());
    find('.dismiss-all')!.focus();
    await press('Escape');
    expect(isOpen()).toBe(false);
    expect(find('.backdrop')).toBeNull();
    expect(document.activeElement).toBe(toggle());
  });

  it('leaves the focus where it is when Escape is pressed and the list is closed', async () => {
    const field = document.body.appendChild(document.createElement('input'));
    field.focus();
    await press('Escape');
    expect(document.activeElement).toBe(field);
    field.remove();
  });

  it('leaves the focus where it is when the list was only hovered', async () => {
    const field = document.body.appendChild(document.createElement('input'));
    field.focus();
    await point('pointerenter', toggle());
    expect(isOpen()).toBe(true);
    await press('Escape');
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(field);
    field.remove();
  });

  it('stays open while the mouse moves from its button to the list', async () => {
    await point('pointerenter', toggle());
    await point('pointerleave', toggle());
    await wait(100);
    await point('pointerenter', find('.messages-inner')!);
    await wait(400);
    expect(isOpen()).toBe(true);
  });

  it('closes soon after the mouse has left both', async () => {
    await point('pointerenter', toggle());
    await point('pointerleave', toggle());
    await wait(400);
    expect(isOpen()).toBe(false);
  });

  it('stays open when the mouse leaves, once its button was pressed', async () => {
    await point('pointerenter', toggle());
    await click(toggle());
    await point('pointerleave', toggle());
    await wait(400);
    expect(isOpen()).toBe(true);
  });

  it('closes from its button while the mouse is still over it', async () => {
    await point('pointerenter', toggle());
    await click(toggle());
    await click(toggle());
    expect(isOpen()).toBe(false);
  });

  it('opens with one tap and closes with the next', async () => {
    await point('pointerenter', toggle(), 'touch');
    expect(isOpen()).toBe(false);
    await click(toggle());
    expect(isOpen()).toBe(true);
    await click(toggle());
    expect(isOpen()).toBe(false);
  });

  it('does not open on hover on a small screen', async () => {
    window.innerWidth = 600;
    await point('pointerenter', toggle());
    expect(isOpen()).toBe(false);
  });

  it('closes when all messages are dismissed', async () => {
    await click(toggle());
    await click(find('.dismiss-all')!);
    expect(isOpen()).toBe(false);
    expect(find('.backdrop')).toBeNull();
  });

  it('stays open until the last message is dismissed', async () => {
    await click(toggle());
    await click(find('.messages .dismiss-btn')!);
    expect(isOpen()).toBe(true);
    await click(find('.messages .dismiss-btn')!);
    expect(isOpen()).toBe(false);
  });
});
