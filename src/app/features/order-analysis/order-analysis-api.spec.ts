import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SERVER_URL } from '@core/http/server-url';
import { type Answer, type AnsweredQuestion } from '@open-api/voila-server';
import { OrderAnalysisApi } from './order-analysis-api';

const LATE_ORDERS_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_count',
  groupBy: 'vestiging',
  groups: [
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: true },
  ],
  openOrderCount: 12,
  summary: 'Utrecht heeft de meeste te late orders: 9 van 60.',
  explanation:
    'Per vestiging is het aantal te late orders geteld. Een order is te laat als de werkelijke leverdatum na de beloofde leverdatum ligt.',
};

describe('OrderAnalysisApi', () => {
  it('should post the question and the order file to the server', () => {
    const { orderAnalysisApi, httpBackend } = setUp();

    orderAnalysisApi
      .ask({ csv: 'vestiging\nUtrecht\n', question: 'Welke vestiging?', earlierQuestions: [] })
      .subscribe();
    const askRequest = httpBackend.expectOne({
      method: 'POST',
      url: 'https://server.example/api/ask',
    });

    expect(askRequest.request.body).toEqual({
      csv: 'vestiging\nUtrecht\n',
      question: 'Welke vestiging?',
      earlierQuestions: [],
    });
  });

  it('should give the answer of the server', () => {
    const { orderAnalysisApi, httpBackend } = setUp();
    let answer: Answer | undefined;
    orderAnalysisApi
      .ask({ csv: 'vestiging\n', question: 'Welke vestiging?', earlierQuestions: [] })
      .subscribe((serverAnswer) => (answer = serverAnswer));

    httpBackend.expectOne('https://server.example/api/ask').flush(LATE_ORDERS_PER_BRANCH);

    expect(answer).toEqual(LATE_ORDERS_PER_BRANCH);
  });
});

function setUp() {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: SERVER_URL, useValue: 'https://server.example' },
    ],
  });

  return {
    orderAnalysisApi: TestBed.inject(OrderAnalysisApi),
    httpBackend: TestBed.inject(HttpTestingController),
  };
}
