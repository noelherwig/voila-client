import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { SERVER_URL } from '@core/http/server-url';
import { type Answer, type AskRequest } from '@open-api/voila-server';
import { type Observable } from 'rxjs';

/** Sends the questions of the order analysis to voila-server. */
@Service()
export class OrderAnalysisApi {
  private readonly httpClient = inject(HttpClient);
  private readonly serverUrl = inject(SERVER_URL);

  /**
   * Asks the server a question about an order file.
   *
   * @param askRequest The text of the order file, the question and the earlier questions.
   * @returns The answer of the server. A failed request gives the HTTP error.
   */
  ask(askRequest: AskRequest): Observable<Answer> {
    return this.httpClient.post<Answer>(`${this.serverUrl}/api/ask`, askRequest);
  }
}
