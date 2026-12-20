import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChessKnight } from '@ng-icons/lucide';
import { APP_NAME } from '../app-info';

/**
 * The knight logo, the app name and the tagline, as a link to the dashboard.
 *
 * The tagline has `aria-hidden`, so the name of the link stays the app name.
 */
@Component({
  selector: 'app-logo',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucideChessKnight })],
  templateUrl: './app-logo.html',
})
export class AppLogo {
  protected readonly appName = APP_NAME;
}
