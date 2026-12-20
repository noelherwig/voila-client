import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';

/** Page for a URL that does not match a route. It has a link back to the dashboard. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, HlmButton],
  templateUrl: './not-found.html',
})
export class NotFound {}
