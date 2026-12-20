import { Component } from '@angular/core';
import { OrderAnalysisBoard } from '@features/order-analysis/order-analysis-board/order-analysis-board';

/** The start page. It shows the order analysis. The route gives its heading "Dashboard". */
@Component({
  selector: 'app-dashboard',
  imports: [OrderAnalysisBoard],
  templateUrl: './dashboard.html',
})
export class Dashboard {}
