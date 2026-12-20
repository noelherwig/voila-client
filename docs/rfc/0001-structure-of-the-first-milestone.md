---
status: Accepted
date: 2026-12-20
author: N.M.G. Herwig
related-adrs: []
---

# Structure of the first milestone

## Summary

This RFC fixes the slices, the target structure and the API contract of milestone v0.1.0. It
fixes only the parts that do not depend on the design. The words come from
[domain.md](../domain.md).

## Motivation

Each slice of the milestone adds a part of one screen: the chart, the percentage, the explanation,
the earlier questions, the missing data and the errors. Without a target, each slice moves the
earlier parts. A refactor after each slice costs more time than a target before the first slice.

The design of the screen does not exist yet. The child components and the screen layout follow
from that design, so this RFC does not fix them.

## Proposed design

### Slices

The first slice only selects an order file. It does not call the server. The walking skeleton
then stays small.

- Slice 1 shows only the name of the order file. It does not count the orders.
- Only the server reads the order file. A count in the client is a second parser that can give a
  different number.
- Slice 5 shows the number of delivered orders and open orders from the answer of the server.

| Order | Slice                                                      | Adds                                                      |
| ----- | ---------------------------------------------------------- | --------------------------------------------------------- |
| 1     | Select an order file (#21)                                 | The page, the feature, `Conversation`                     |
| 2     | Save the access code (#22)                                 | `core/access-code/`                                       |
| 3     | Ask a question about an order file (#12, without the code) | `OrderAnalysisApi`, the chart, the e2e setup              |
| 4     | Show the late percentage with the order count (#13)        | The percentage and the order count in the chart           |
| 5     | Explain the calculation (#14)                              | The explanation, the delivered orders and the open orders |
| 6     | Ask a follow-up question about the same file (#15)         | The earlier questions                                     |
| 7     | Show the missing data for an unsupported question (#16)    | The missing data                                          |
| 8     | Show clear messages for errors and slow answers (#17)      | The error and loading states in `Conversation`            |
| 9     | Add the architecture diagram and the README (#18)          | Documentation only                                        |

### Target structure

```
src/
├── environments/                           the server URL of each build (ADR-0005)
├── open-api/
│   └── voila-server.ts                     the types of the API contract, hand-written
└── app/
    ├── app.routes.ts                       '' loads pages/dashboard
    ├── pages/
    │   ├── dashboard/                      replaces pages/home: heading and <app-order-analysis-board />
    │   └── not-found/
    ├── features/order-analysis/
    │   ├── order-analysis-board/           the parent: provides Conversation, shows the children
    │   │   ├── order-file-picker/          the field "CSV-bestand kiezen"
    │   │   ├── question-form/              the field "Vraag"
    │   │   ├── late-order-chart/           the bar chart of the answer
    │   │   └── <child components>          follow from the design
    │   ├── order-analysis-api.ts           POST /api/ask with the types from src/open-api
    │   └── conversation.ts                 the state service: file, questions, answer, status
    └── core/
        ├── access-code/
        │   ├── access-code-store.ts        keeps the access code in localStorage
        │   ├── access-code-interceptor.ts  adds X-Access-Code; removes the code after a 401
        │   └── access-code-form/           the field "Toegangscode"
        └── http/                           errorInterceptor and SERVER_URL
```

- The feature is `order-analysis`. The name tells the subject: the orders in the order file.
- The parent and its children follow the rules in
  [State of a feature](../code-style.md#state-of-a-feature).
- The access code is in `core`, because each request to the server needs it.
- `OrderAnalysisBoard` shows `AccessCodeForm` until the store has a code.
- The plan of slice 3 chooses how the client gets the server URL, with an ADR.
- `Conversation` keeps the order file, the earlier questions, the current answer and the status.
- `Conversation` reads the order file as text. The server reads the columns and the orders.

### API contract

The types of the full contract go into `src/open-api/voila-server.ts` in slice 3, for all later
slices. The fixed answers of the integration scenarios also start in slice 3.

- The file is hand-written. Its header tells this. It does not claim that a tool generated it.
- The file has the shape of a generated file. A generator from an OpenAPI schema of the server can
  replace it later. See "Generated contract" in the [roadmap](../roadmap.md).
- The file contains only types. It imports nothing.
- `OrderAnalysisApi` and the steps in `tests/` import the types with `import type`.
- Slice 3 adds the folder, the path alias `@open-api/*` and the element in the ESLint boundaries.
- Slice 3 changes the rule for the types of the API contract in
  [code-style.md](../code-style.md#files-in-srcapp) and records the decision in an ADR.

```ts
type Metric = 'late_count' | 'late_percentage';
type GroupBy = 'vestiging' | 'vervoerder';

interface AnsweredQuestion {
  status: 'answered';
  metric: Metric;
  groupBy: GroupBy;
  groups: { name: string; lateCount: number; deliveredCount: number; latePercentage: number }[];
  openOrderCount: number;
  explanation: string;
}

interface UnsupportedQuestion {
  status: 'unsupported';
  missingData: string[];
  explanation: string;
}
```

An error has the status 400, 401, 429 or 502 and the body `{ "error": "<Dutch message>" }`.

### Server changes

The owner can change `voila-server`. These changes make the client simpler:

| Change                                                      | Reason                                                        |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| List `metric`, `groupBy` and `openOrderCount` in the README | The server already sends them. The contract is then complete. |
| Remove `detail` from the 502 body, or list it               | The client shows only `error`.                                |

## Alternatives

- **Fix the child components now.** The design does not exist yet, so the components can change.
  A wrong target costs more than no target.
- **The types of the contract in the API service of the feature.** This is the current rule. A
  generator then has no place of its own, and the tests import from a feature.
- **The types of the contract in a folder in the root of the repository.** The tsconfig, ESLint
  and the coverage check then need an extra path.
- **The access code in the shell.** The shell then knows about the server. Only the order analysis
  needs the code.
- **Check the columns of the order file in the client.** The rules are then in two places. The
  server already gives a Dutch message for a wrong file.

## Drawbacks

- The target can change during a slice. Update this RFC in that pull request.
- The page `dashboard` replaces `home`. The home scenarios then change in slice 1.

## Open questions

- Which child components does the design need? The design is a separate step after this RFC.
