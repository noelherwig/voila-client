import { Component } from '@angular/core';
import { OrderAnalysisBoard } from '@features/order-analysis/order-analysis-board/order-analysis-board';
import { APP_NAME } from '@core/app-info';

/**
 * The start page. It shows the order analysis.
 *
 * The `h1` is only for screen readers, because the logo in the header already shows the app name.
 */
@Component({
  selector: 'app-dashboard',
  imports: [OrderAnalysisBoard],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly appName = APP_NAME;
}
