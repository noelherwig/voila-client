import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

// Lucide has no plain question mark. These are the paths of lucideCircleQuestionMark without the
// circle, so the icon keeps the stroke style of the other Lucide icons. The view box crops the
// empty space around the glyph, so the glyph fills the icon.
const QUESTION_MARK_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 4 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" style="stroke-width:var(--ng-icon__stroke-width, 2)"><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path></svg>';

/** Page for a URL that does not match a route. It has a link back to the dashboard. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, NgIcon, HlmButton, HlmEmptyImports],
  providers: [provideIcons({ questionMark: QUESTION_MARK_ICON })],
  templateUrl: './not-found.html',
})
export class NotFound {}
