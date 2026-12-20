import { Component, type ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  type ActivatedRouteSnapshot,
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLayoutDashboard } from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { filter, map } from 'rxjs';
import { LogOutButton } from '../auth/log-out-button/log-out-button';
import { AppLogo } from '../app-logo/app-logo';
import { ThemeToggle } from '../theme/theme-toggle/theme-toggle';

/**
 * Application frame: skip link, sidebar, header with the heading of the page, and the routed page.
 *
 * Each route in the shell gives its heading in `data.heading`. The shell shows it as the `h1`
 * (ADR-0012). The element around the `<router-outlet>` is a flex column, and the routed page grows
 * to fill it. A page with an empty state can then center its content.
 */
@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NgIcon,
    HlmSidebarImports,
    AppLogo,
    LogOutButton,
    ThemeToggle,
  ],
  providers: [provideIcons({ lucideLayoutDashboard })],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly mainContent = viewChild.required<ElementRef<HTMLElement>>('mainContent');

  protected readonly pageHeading = toSignal(
    this.router.events.pipe(
      filter((routerEvent) => routerEvent instanceof NavigationEnd),
      map(() => readPageHeading(this.activatedRoute.snapshot)),
    ),
    { initialValue: readPageHeading(this.activatedRoute.snapshot) },
  );

  // The base href makes "#main-content" point to the root URL. The browser then opens the
  // dashboard. This method stops that navigation and moves the focus to the main content.
  protected focusMainContent(skipLinkClick: Event): void {
    skipLinkClick.preventDefault();
    this.mainContent().nativeElement.focus();
  }
}

function readPageHeading(shellRoute: ActivatedRouteSnapshot): string {
  let pageRoute = shellRoute;

  while (pageRoute.firstChild) {
    pageRoute = pageRoute.firstChild;
  }

  const pageHeading: unknown = pageRoute.data['heading'];

  return typeof pageHeading === 'string' ? pageHeading : '';
}
