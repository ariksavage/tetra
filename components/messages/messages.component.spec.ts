/**
 * Tests for the messages list: how it opens, and every way it closes.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-31 by Arik Savage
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

  afterEach(() => element.remove());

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
    toggle().dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    await settle();
    expect(isOpen()).toBe(true);
    await press('Escape');
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(field);
    field.remove();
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
