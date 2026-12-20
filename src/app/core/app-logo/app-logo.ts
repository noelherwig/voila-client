import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChessKnight } from '@ng-icons/lucide';
import { APP_NAME } from '../app-info';

/** The knight logo and the app name, as a link to the dashboard. */
@Component({
  selector: 'app-logo',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucideChessKnight })],
  templateUrl: './app-logo.html',
})
export class AppLogo {
  protected readonly appName = APP_NAME;
}
