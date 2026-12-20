import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFileQuestionMark } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

/**
 * Page for a URL that does not match a route. It has a link back to the dashboard.
 *
 * A decorative spotlight shines from the top-left corner, as on the 404 page of Spartan. The
 * gradient fades out inside its box, so no straight edge shows.
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, NgIcon, HlmButton, HlmEmptyImports],
  providers: [provideIcons({ lucideFileQuestionMark })],
  templateUrl: './not-found.html',
})
export class NotFound {}
