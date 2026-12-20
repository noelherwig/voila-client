import { Component } from '@angular/core';
import { APP_NAME } from '@core/app-info';

/** Temporary home page. Replace it with the first real feature. */
@Component({
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {
  protected readonly appName = APP_NAME;
}
