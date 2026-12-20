import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMonitor, lucideMoon, lucideSun } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { ThemeSettings, type ThemePreference } from '../theme-settings';

interface ThemeOption {
  readonly value: ThemePreference;
  readonly label: string;
  readonly icon: string;
}

/** Menu button that lets the user choose the light, dark or system theme. */
@Component({
  selector: 'app-theme-toggle',
  imports: [NgIcon, HlmButton, HlmDropdownMenuImports],
  providers: [provideIcons({ lucideSun, lucideMoon, lucideMonitor })],
  templateUrl: './theme-toggle.html',
})
export class ThemeToggle {
  protected readonly themeSettings = inject(ThemeSettings);

  protected readonly themeOptions: readonly ThemeOption[] = [
    { value: 'light', label: 'Licht', icon: 'lucideSun' },
    { value: 'dark', label: 'Donker', icon: 'lucideMoon' },
    { value: 'system', label: 'Systeem', icon: 'lucideMonitor' },
  ];

  protected readonly triggerIconName = computed(() =>
    this.themeSettings.resolvedTheme() === 'dark' ? 'lucideMoon' : 'lucideSun',
  );
}
