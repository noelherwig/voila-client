import { Component, type ElementRef, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LogOutButton } from '../auth/log-out-button/log-out-button';
import { AppLogo } from '../app-logo/app-logo';
import { ThemeToggle } from '../theme/theme-toggle/theme-toggle';

/**
 * Application frame: skip link, header with the logo and the buttons, and the routed content.
 *
 * The routed page fills the height of the main content as a flex column. A page can then center
 * its content vertically, for example the empty state of the not-found page.
 *
 * A decorative spotlight shines from the top-left corner, as on the Spartan site. It sits behind
 * the header and the main content. The gradient fades out inside its box, so no straight edge
 * shows.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, AppLogo, LogOutButton, ThemeToggle],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly mainContent = viewChild.required<ElementRef<HTMLElement>>('mainContent');

  // The base href makes "#main-content" point to the root URL. The browser then opens the
  // dashboard. This method stops that navigation and moves the focus to the main content.
  protected focusMainContent(skipLinkClick: Event): void {
    skipLinkClick.preventDefault();
    this.mainContent().nativeElement.focus();
  }
}
