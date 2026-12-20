import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleQuestionMark } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { AppLogo } from '@core/app-logo/app-logo';
import { ThemeToggle } from '@core/theme/theme-toggle/theme-toggle';

/**
 * Page for a URL that does not match a route. It has a link back to the dashboard. The page is
 * outside the shell, so a visitor without an access code sees no menu. It shows the logo and the
 * theme toggle itself, as the login page does.
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, NgIcon, HlmButton, HlmEmptyImports, AppLogo, ThemeToggle],
  providers: [provideIcons({ lucideCircleQuestionMark })],
  templateUrl: './not-found.html',
})
export class NotFound {}
