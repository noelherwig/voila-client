import { Component, inject } from '@angular/core';
import { Conversation } from '../conversation';
import { OrderFilePicker } from './order-file-picker/order-file-picker';

/** The order analysis: it provides the conversation and shows its parts. */
@Component({
  selector: 'app-order-analysis-board',
  imports: [OrderFilePicker],
  providers: [Conversation],
  templateUrl: './order-analysis-board.html',
})
export class OrderAnalysisBoard {
  protected readonly conversation = inject(Conversation);
}
