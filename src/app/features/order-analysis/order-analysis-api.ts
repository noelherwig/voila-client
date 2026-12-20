import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { SERVER_URL } from '@core/http/server-url';
import { type components, type paths } from '@open-api/voila-server';
import { type Observable } from 'rxjs';

type Schemas = components['schemas'];

/** The body of a question to the server: the order file, the question and the earlier questions. */
export type AskRequest = Schemas['AskRequest'];

/** The column that splits the orders into groups: `vestiging` or `vervoerder`. */
export type GroupBy = Schemas['GroupBy'];

/** The orders of one branch or one carrier. */
export type Group = Schemas['Group'];

/** An answer with a group for each branch or carrier, sorted by the metric, highest first. */
export type AnsweredQuestion = Schemas['AnsweredQuestion'];

/** An answer to a question that the order file cannot answer. */
export type UnsupportedQuestion = Schemas['UnsupportedQuestion'];

/** The reply of the server to a question: answered or unsupported. */
export type Answer = paths['/api/ask']['post']['responses'][200]['content']['application/json'];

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
