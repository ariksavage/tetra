/**
 * The account menu in the header. Pressing its button opens it, and so does
 * hovering, except on a small or touch screen. Following a link, pressing the
 * button again or Escape closes it.
 *
 * @author   Arik Savage
 * @since    2025-01-09
 * @modified 2027-01-01 by Arik Savage
 */
import { Component, ChangeDetectionStrategy, ElementRef, HostBinding, HostListener, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {  UserService  } from '@tetra/services/user.service';
import { User } from '@tetra/classes/user';
import { USER_MENU_ITEMS, UserMenuItem } from './user-menu-items';
import { ADMIN_MENU_ITEMS, visibleMenuItems } from './admin-menu-items';

@Component({
    selector: '.user-menu',
    imports: [CommonModule, RouterLink],
    templateUrl: './user-menu.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './user-menu.component.scss'
})
export class UserMenuComponent {
  user?: User;
  open: boolean = false;
  /** Keeps a closed menu closed while the pointer is still over it, as hovering would show it again. */
  @HostBinding('class.dismissed') dismissed: boolean = false;
  @ViewChild('toggleButton') private toggleButton?: ElementRef<HTMLButtonElement>;
  readonly items: UserMenuItem[] = inject(USER_MENU_ITEMS);
  readonly adminPages: UserMenuItem[] = inject(ADMIN_MENU_ITEMS);

  constructor(private userService: UserService) {
    userService.getUser().subscribe((user: User | null) => {
      if (user) {
        this.user = user;
      }
    });
  }

  loggedIn() {
    return (this.user && this.user.id);
  }

  canSee(item: UserMenuItem): boolean {
    return visibleMenuItems([item], this.user).length > 0;
  }

  /** The admin pages this user may open. */
  adminItems(): UserMenuItem[] {
    return visibleMenuItems(this.adminPages, this.user);
  }

  logout(event?: Event) {
    // The link has a real href for accessibility, but logging out happens in the app.
    event?.preventDefault();
    this.close();
    this.userService.logout();
  }

  toggle() {
    if (this.open) {
      this.close();
    } else {
      this.open = true;
      this.dismissed = false;
    }
  }

  close() {
    this.open = false;
    this.dismissed = true;
  }

  @HostListener('mouseenter')
  onPointerEnter() {
    this.dismissed = false;
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    // A menu that was only hovered never took the focus, so there is none to give back.
    const pressedOpen = this.open;
    this.close();
    if (pressedOpen) {
      this.toggleButton?.nativeElement.focus();
    }
  }
}
