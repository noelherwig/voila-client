---
status: In review
date: 2026-12-20
author: N.M.G. Herwig
related-adrs: []
---

# Structure and screen layout of the first milestone

## Summary

This RFC fixes the target tree of the feature and the layout of the final screen for milestone
v0.1.0. Each slice then adds files to a known place. The words come from
[domain.md](../domain.md).

## Motivation

Each slice of the milestone adds a part of one screen: the chart, the percentage, the explanation,
the earlier questions, the missing data and the errors. Without a target, each slice moves the
earlier parts. In Checkcub, the pages layer and the state service came as refactors after the
first features.

## Proposed design

### Slices

The first slice only selects an order file. It does not call the server. The walking skeleton
then stays small.

| Order | Slice                                                      | Adds                                                  |
| ----- | ---------------------------------------------------------- | ----------------------------------------------------- |
| 1     | Select an order file (new issue)                           | The page, the feature, `Conversation`, `QuestionForm` |
| 2     | Save the access code (split from #12)                      | `core/access-code/`                                   |
| 3     | Ask a question about an order file (#12, without the code) | `AnalysisApi`, `AnswerChart`, the e2e setup           |
| 4     | Show the late percentage with the order count (#13)        | A second label in `AnswerChart`                       |
| 5     | Explain the calculation (#14)                              | `AnswerExplanation`                                   |
| 6     | Ask a follow-up question about the same file (#15)         | `EarlierQuestions`                                    |
| 7     | Show the missing data for an unsupported question (#16)    | `MissingData`                                         |
| 8     | Show clear messages for errors and slow answers (#17)      | The error and loading states in `Conversation`        |
| 9     | Add the architecture diagram and the README (#18)          | Documentation only                                    |

### Target tree

```
src/app/
├── app.routes.ts                       '' loads pages/dashboard
├── pages/
│   ├── dashboard/                      replaces pages/home: heading and <app-analysis-board />
│   └── not-found/
├── features/analysis/
│   ├── analysis-board/                 the parent: provides Conversation, shows the children
│   │   ├── question-form/              order file and question; emits fileSelected, questionAsked
│   │   ├── answer-chart/               one bar for each group, the top group first
│   │   ├── answer-explanation/         the explanation and the open orders
│   │   ├── missing-data/               the missing data of an unsupported question
│   │   ├── earlier-questions/          the earlier questions of the conversation
│   │   └── analysis-board.ts|html|spec.ts
│   ├── analysis-api.ts                 POST /api/ask and the types of the API contract
│   └── conversation.ts                 the state service: file, questions, answer, status
└── core/
    ├── access-code/
    │   ├── access-code-store.ts        keeps the access code in localStorage
    │   ├── access-code-interceptor.ts  adds X-Access-Code; removes the code after a 401
    │   └── access-code-form/           the field "Toegangscode"
    └── http/                           errorInterceptor and the server URL
```

- The feature is `analysis`, like the Django app on the server.
- The access code is in `core`, because each request to the server needs it.
- `AnalysisBoard` shows `AccessCodeForm` until the store has a code.
- The plan of slice 3 chooses how the client gets the server URL, with an ADR.
- `Conversation` keeps the order file, the earlier questions, the current answer and the status.
- `Conversation` reads the order file as text. The server reads the columns and the orders.

### API contract

The types of the full contract go into `analysis-api.ts` in slice 3, for all later slices. The
fixed answers of the integration scenarios also start in slice 3.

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

### Screen layout

The main screen is a laptop on a projector during an intake. The client must see the top group
at a glance.

Laptop, 1024 px and wider:

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ♞ Voilà AI Dashboard                                           [ thema ] │
├──────────────────────────────────────────────────────────────────────────┤
│ Dashboard                                                                │
│ Voor de juiste zet.                                                      │
│                                                                          │
│ ┌ Vraag ───────────────────┐  ┌ Antwoord ──────────────────────────────┐ │
│ │ CSV-bestand              │  │ Welke vestiging heeft de meeste orders │ │
│ │ [ orders.csv         ✕ ] │  │ te laat geleverd?                      │ │
│ │                          │  │                                        │ │
│ │ Vraag                    │  │ Utrecht    ██████████████████  9       │ │
│ │ [ ...                  ] │  │ Eindhoven  ███████████         6       │ │
│ │ [ Vraag stellen ]        │  │ Zwolle     █████               3       │ │
│ │                          │  │                                        │ │
│ │ Eerdere vragen           │  │ Uitleg                                 │ │
│ │ 1. Welke vestiging ...   │  │ <explanation of the server>            │ │
│ │                          │  │ 4 open orders tellen niet mee.         │ │
│ └──────────────────────────┘  └────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
```

Phone: one column, in this order: the question card, the answer card, the earlier questions.

| Part                 | Layout                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------- |
| Chart                | Horizontal bars. Long branch names stay readable. The top group is the first bar.       |
| Top group            | The first bar has the primary color. The other bars have a muted color.                 |
| Value                | The value is at the end of each bar. The user does not read an axis.                    |
| Percentage           | The bar shows "25%" and "3 van 12 orders".                                              |
| Accessibility        | The chart has a text alternative: a list or a table with the same values.               |
| No access code       | The question card shows only the field "Toegangscode". The answer card is empty.        |
| No answer yet        | The answer card shows "Stel een vraag over je CSV-bestand."                             |
| Loading              | The answer card shows a loading state. After 5 seconds it tells that the server starts. |
| Unsupported question | The answer card shows the missing data as a list and the explanation. It has no chart.  |
| Error                | An alert at the top of the answer card shows the Dutch message of the server.           |

### Server changes

The owner can change `voila-server`. These changes make the client simpler:

| Change                                                      | Reason                                                        |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| List `metric`, `groupBy` and `openOrderCount` in the README | The server already sends them. The contract is then complete. |
| Remove `detail` from the 502 body, or list it               | The client shows only `error`.                                |

## Alternatives

- **A separate page for each step: the file, the question and the answer.** A follow-up question
  then needs a page change. The brief asks for a quick follow-up question.
- **Vertical bars.** Long branch names then turn or shorten, and the top group is not first.
- **The access code in the shell.** The shell then knows about the server. Only the analysis needs
  the code.
- **Check the columns of the order file in the client.** The rules are then in two places. The
  server already gives a Dutch message for a wrong file.

## Drawbacks

- The target can change during a slice. Update this RFC in that pull request.
- The page `dashboard` replaces `home`. The home scenarios then change in slice 1.

## Open questions

- Is `dashboard` a good name for the page, and `analysis` for the feature?
- Does slice 1 show the number of orders in the file, or only the file name?
- Do we add example questions as buttons in the empty answer card? It helps the demo, but it is an
  extra part.
