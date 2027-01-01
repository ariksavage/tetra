/**
 * The messages list, its button in the header, and the toast shown as each
 * message arrives.
 *
 * Its button opens the list, and so does a mouse over it, except on a small
 * screen. Pressing the button again, Escape, a click outside or dismissing every
 * message closes it.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2027-01-01 by Arik Savage
 */
import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, ChangeDetectorRef, ElementRef, HostListener, ViewChild } from '@angular/core';

import { MessageService } from '@tetra/services/message.service';


@Component({
    selector: '.app-messages',
    imports: [CommonModule],
    templateUrl: './messages.component.html',
    styleUrl: './messages.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class MessagesComponent {
  @ViewChild('toggleButton') private toggleButton?: ElementRef<HTMLButtonElement>;
  _list: Array<any> = [];
  count: number = 0;
  open: boolean = false;
  toggleOpen: boolean = false;
  toastMessage: any = null;

  /** Up to this width, in pixels, the list fills the screen and only its button opens it. */
  private readonly smallScreen = 600;
  /** How long the mouse may take to cross from the button to the list, in milliseconds. */
  private readonly hoverGrace = 300;
  private hoverTimer?: ReturnType<typeof setTimeout>;

  toggle() {
    if (this.toggleOpen) {
      this.hideAll();
    } else {
      this.toggleOpen = true;
    }
  }

  /** A tap also counts as entering, so this listens to a mouse only. */
  onPointerEnter(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || window.innerWidth <= this.smallScreen) {
      return;
    }
    clearTimeout(this.hoverTimer);
    this.open = true;
  }

  onPointerLeave() {
    clearTimeout(this.hoverTimer);
    this.hoverTimer = setTimeout(() => {
      this.open = false;
      this.cdRef.markForCheck();
    }, this.hoverGrace);
  }

  hideAll() {
    clearTimeout(this.hoverTimer);
    this.open = false;
    this.toggleOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    // A list that was only hovered never took the focus, so there is none to give back.
    const pressedOpen = this.toggleOpen;
    this.hideAll();
    if (pressedOpen) {
      this.toggleButton?.nativeElement.focus();
    }
  }

  constructor(
    private messages: MessageService,
    private cdRef:ChangeDetectorRef
  ) {
    messages.getMessage().subscribe((message: any) => {
      this.handleToast(message);
      this._list.push(message);
      this.count++;
      this.cdRef.detectChanges();

    })
  }
  /**
   * How long a toast stays up, in milliseconds. Errors stay until dismissed,
   * and any toast stays while the pointer or keyboard focus is on it.
   */
  toastDuration = 5000;
  private toastTimer?: ReturnType<typeof setTimeout>;

  dismissToast(id: string) {
    this.remove(id);
    this.clearToast();
  }

  handleToast(message: any) {
    this.toastMessage = message;
    this.cdRef.detectChanges();
    this.resumeToast();
  }

  /** Hold the toast while it's hovered or focused. */
  pauseToast() {
    clearTimeout(this.toastTimer);
  }

  /** Start (or restart) the countdown to hiding the toast, unless it's an error. */
  resumeToast() {
    clearTimeout(this.toastTimer);
    if (!this.toastMessage || this.toastMessage.type === 'error') {
      return;
    }
    this.toastTimer = setTimeout(() => this.clearToast(), this.toastDuration);
  }

  private clearToast() {
    clearTimeout(this.toastTimer);
    this.toastMessage = null;
    this.cdRef.detectChanges();
  }

  ngAfterViewInit() {
    this.cdRef.detectChanges();
  }

  ngOnDestroy() {
    clearTimeout(this.hoverTimer);
  }

  detectChanges() {
    this.cdRef.detectChanges();
  }

  icon() {
    let icon = 'fa-bell ';
    icon += this.count > 0 ? 'fa-solid' : 'fa-regular';
    return icon;
  }

  list() {
    return this._list.sort(function(a,b): any{
      return b.date.getTime() - a.date.getTime();
    });
  }

  remove(messageId: string) {
    this._list = this._list.filter((message: any) => {
      return message.messageId !== messageId;
    })
    this.count = this._list.length;
    if (this.count == 0) {
      // Its button is gone too, so nothing else could close it.
      this.hideAll();
      this.cdRef.detectChanges();
    }
  }

  clearList() {
    this._list = [];
    this.count = 0;
    this.hideAll();
  }
}
