import { Component } from '@angular/core';
import { OrderAnalysisBoard } from '@features/order-analysis/order-analysis-board/order-analysis-board';
import { APP_NAME } from '@core/app-info';

/** The start page. It shows the app name and the order analysis. */
@Component({
  selector: 'app-dashboard',
  imports: [OrderAnalysisBoard],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly appName = APP_NAME;
}
