/**
 * The API contract of voila-server.
 *
 * A human writes this file. No tool generates it. It has the shape of the output of
 * openapi-typescript, so a file that a generator makes from an OpenAPI schema of the server can
 * replace it. See ADR-0006, ADR-0008 and the README of voila-server. The file contains only types.
 */

/** The endpoints of voila-server. */
export interface paths {
  '/api/ask': {
    /** Answers one question about the order file in the request body. */
    post: {
      requestBody: {
        content: {
          'application/json': components['schemas']['AskRequest'];
        };
      };
      responses: {
        /** The answer: answered, unsupported or help. */
        200: {
          content: {
            'application/json': components['schemas']['Answer'];
          };
        };
        /** The request body or the order file is not valid. */
        400: {
          content: { 'application/json': components['schemas']['ErrorBody'] };
        };
        /** The access code in the header `X-Access-Code` is wrong. */
        401: {
          content: { 'application/json': components['schemas']['ErrorBody'] };
        };
        /** The client asked too many questions in one hour. */
        429: {
          content: { 'application/json': components['schemas']['ErrorBody'] };
        };
        /** The agent did not give a valid choice. */
        502: {
          content: { 'application/json': components['schemas']['ErrorBody'] };
        };
      };
    };
  };
}

/** The schemas of the request and response bodies. */
export interface components {
  schemas: {
    /** The calculation that the agent chooses. */
    Metric: 'late_count' | 'late_percentage';
    /** The column that splits the orders into groups. */
    GroupBy: 'vestiging' | 'vervoerder';
    /** The body of `POST /api/ask`. */
    AskRequest: {
      /** The full text of the order file. */
      csv: string;
      /** The question in Dutch. */
      question: string;
      /** The earlier questions about the same order file, oldest first. */
      earlierQuestions: string[];
    };
    /** The orders of one branch or one carrier. */
    Group: {
      name: string;
      lateCount: number;
      deliveredCount: number;
      latePercentage: number;
      /**
       * True for each group that answers the question: the highest or the lowest group. A tie gives
       * more than one answer group. Each group is false when the question asks for no single group.
       */
      isAnswer: boolean;
    };
    /** An answer with a group for each branch or carrier, sorted by the metric, highest first. */
    AnsweredQuestion: {
      status: 'answered';
      metric: components['schemas']['Metric'];
      groupBy: components['schemas']['GroupBy'];
      groups: components['schemas']['Group'][];
      openOrderCount: number;
      /** One Dutch sentence with the answer. */
      summary: string;
      /** The method of the calculation, in Dutch. It does not give the answer. */
      explanation: string;
    };
    /** An answer to a question that the order file cannot answer. */
    UnsupportedQuestion: {
      status: 'unsupported';
      missingData: string[];
      explanation: string;
    };
    /** An answer to a question about what the user can ask. */
    HelpAnswer: {
      status: 'help';
    };
    /** The reply of the server to a question: answered, unsupported or help. */
    Answer:
      | components['schemas']['AnsweredQuestion']
      | components['schemas']['UnsupportedQuestion']
      | components['schemas']['HelpAnswer'];
    /** The body of an error response, with a Dutch message. */
    ErrorBody: {
      error: string;
    };
  };
}

/** The calculation that the agent chooses. */
export type Metric = components['schemas']['Metric'];

/** The column that splits the orders into groups: `vestiging` or `vervoerder`. */
export type GroupBy = components['schemas']['GroupBy'];

/** The body of a question to the server: the order file, the question and the earlier questions. */
export type AskRequest = components['schemas']['AskRequest'];

/** The orders of one branch or one carrier. */
export type Group = components['schemas']['Group'];

/** An answer with a group for each branch or carrier, sorted by the metric, highest first. */
export type AnsweredQuestion = components['schemas']['AnsweredQuestion'];

/** An answer to a question that the order file cannot answer. */
export type UnsupportedQuestion = components['schemas']['UnsupportedQuestion'];

/** An answer to a question about what the user can ask. */
export type HelpAnswer = components['schemas']['HelpAnswer'];

/** The reply of the server to a question: answered, unsupported or help. */
export type Answer = components['schemas']['Answer'];

/** The body of an error response, with a Dutch message. */
export type ErrorBody = components['schemas']['ErrorBody'];
