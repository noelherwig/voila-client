import { Component, type ElementRef, viewChild } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChessKnight } from '@ng-icons/lucide';
import { APP_NAME } from '../app-info';
import { ThemeToggle } from '../theme/theme-toggle/theme-toggle';

/** Application frame: skip link, header with navigation and the routed content. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, NgIcon, ThemeToggle],
  providers: [provideIcons({ lucideChessKnight })],
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly appName = APP_NAME;

  private readonly mainContent = viewChild.required<ElementRef<HTMLElement>>('mainContent');

  // The base href makes "#main-content" point to the root URL. The browser then opens the
  // dashboard. This method stops that navigation and moves the focus to the main content.
  protected focusMainContent(skipLinkClick: Event): void {
    skipLinkClick.preventDefault();
    this.mainContent().nativeElement.focus();
  }
}
