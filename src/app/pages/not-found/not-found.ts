import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleQuestionMark } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

/** Page for a URL that does not match a route. It has a link back to the dashboard. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, NgIcon, HlmButton, HlmEmptyImports],
  providers: [provideIcons({ lucideCircleQuestionMark })],
  templateUrl: './not-found.html',
})
export class NotFound {}
