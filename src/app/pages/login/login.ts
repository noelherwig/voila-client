import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { AccessCodeForm } from '@core/access-code/access-code-form/access-code-form';
import { AppLogo } from '@core/app-logo/app-logo';
import { ThemeToggle } from '@core/theme/theme-toggle/theme-toggle';

/**
 * The login page. It asks for the access code next to a decorative image. The page has no header
 * of the shell, so it shows the logo and the theme toggle itself.
 */
@Component({
  selector: 'app-login',
  imports: [NgOptimizedImage, AccessCodeForm, AppLogo, ThemeToggle],
  templateUrl: './login.html',
})
export class Login {}
