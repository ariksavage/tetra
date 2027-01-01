/**
 * Tests for the checkbox field: it is one real checkbox, drawn as a switch.
 * Whether the keyboard reaches it depends on its styles, which these tests do not load.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-31 by Arik Savage
 */
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldCheckboxComponent } from './field-checkbox.component';

@Component({
  imports: [FieldCheckboxComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div class="field checkbox" label="Main image" [model]="value" (modelChange)="receive($event)"></div>`
})
class HostComponent {
  value: any = false;
  received: any[] = [];

  receive(value: any) {
    this.value = value;
    this.received.push(value);
  }
}

describe('FieldCheckboxComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let element: HTMLElement;

  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    // Longer than a field waits before it hands over a change
    await new Promise((resolve) => setTimeout(resolve, 150));
    fixture.detectChanges();
  };
  const checkbox = () => element.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
  const drawnOn = () => element.querySelector('.toggle')!.classList.contains('on');

  beforeEach(async () => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    element = fixture.nativeElement;
    document.body.appendChild(element);
    await settle();
  });

  afterEach(() => element.remove());

  it('is announced as a switch, by its label', () => {
    expect(checkbox().getAttribute('role')).toBe('switch');
    expect(checkbox().labels![0].textContent).toBe('Main image');
  });

  // The browser turns the Space key, and a click on the label, into a click on the checkbox.
  it('hands over each change once, with the new value', async () => {
    checkbox().click();
    await settle();
    expect(host.received).toEqual([true]);
    expect(drawnOn()).toBe(true);

    checkbox().click();
    await settle();
    expect(host.received).toEqual([true, false]);
    expect(drawnOn()).toBe(false);
  });

  it('changes once when its label is clicked', async () => {
    element.querySelector('label')!.click();
    await settle();
    expect(host.received).toEqual([true]);
  });

  it('changes only through the checkbox, not the drawing', async () => {
    element.querySelector<HTMLElement>('.toggle-inner')!.click();
    await settle();
    expect(host.received).toEqual([]);
  });

  it('follows a value set by the page', async () => {
    host.value = true;
    await settle();
    expect(checkbox().checked).toBe(true);
    expect(drawnOn()).toBe(true);
    expect(host.received).toEqual([]);
  });
});
