import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogOut } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { AccessCodeStore } from '../access-code-store';

/** Button that logs the user out: it removes the access code and opens the login page. */
@Component({
  selector: 'app-log-out-button',
  imports: [NgIcon, HlmButton],
  providers: [provideIcons({ lucideLogOut })],
  templateUrl: './log-out-button.html',
})
export class LogOutButton {
  protected readonly accessCodeStore = inject(AccessCodeStore);
  private readonly router = inject(Router);

  protected async logOut(): Promise<void> {
    this.accessCodeStore.removeAccessCode();
    await this.router.navigateByUrl('/login');
  }
}
