# Domain words

This file lists the words of the domain. Use these words in the code, the tests, the docs and the
UI. Use one word for each meaning.

## Contents

- [Rules](#rules)
- [The order file](#the-order-file)
- [The calculation](#the-calculation)
- [The conversation](#the-conversation)
- [Access](#access)
- [Words that we do not use](#words-that-we-do-not-use)

## Rules

- Use the code name in the code, the tests and the docs.
- Use the Dutch text in the UI and in the quoted UI text of the Gherkin scenarios.
- Keep the values of the API contract as the server sends them, for example `vestiging`.
- Add a word to this file before you use it in the code.
- When you change a word, change it in the code, the tests and this file in one pull request.

## The order file

| Code name     | Dutch UI text            | Meaning                                                                                   |
| ------------- | ------------------------ | ----------------------------------------------------------------------------------------- |
| order file    | CSV-bestand              | The CSV file that the user selects. It contains one order on each line.                   |
| order         | order                    | One line in the order file.                                                               |
| order ID      | Order ID                 | The code of an order, for example `ORD-1001`. The column is `order_id`.                   |
| branch        | vestiging                | The branch that handles the order. The API value is `vestiging`.                          |
| carrier       | vervoerder               | The company that delivers the order. The API value is `vervoerder`.                       |
| promised date | beloofde leverdatum      | The date that the branch promised for the delivery.                                       |
| actual date   | werkelijke leverdatum    | The date of the delivery. It is empty for an open order.                                  |
| column        | kolom                    | One field of the order file, for example `vestiging`.                                     |
| order table   | Orders                   | The table that shows the orders of the order file in the panel "Orders", 10 on each page. |
| order counts  | orders · geleverd · open | The number of orders, delivered orders and open orders in the order file.                 |

## The calculation

| Code name       | Dutch UI text      | Meaning                                                                    |
| --------------- | ------------------ | -------------------------------------------------------------------------- |
| delivered order | geleverde order    | An order with an actual date. Only delivered orders count.                 |
| open order      | open order         | An order without an actual date. It does not count in the calculation.     |
| late order      | te laat            | A delivered order with an actual date after the promised date.             |
| on time         | op tijd            | A delivered order with an actual date on or before the promised date.      |
| late count      | aantal te laat     | The number of late orders in a group. The API value is `late_count`.       |
| late percentage | percentage te laat | The late orders as a percentage of the delivered orders in a group.        |
| metric          | berekening         | The late count or the late percentage. The agent chooses it.               |
| grouping        | groepering         | The column that splits the orders into groups. The API field is `groupBy`. |
| group           | groep              | The orders of one branch or one carrier. The chart shows one bar for each. |
| bar             | staaf              | The part of the chart that shows one group.                                |
| chart           | staafdiagram       | The bar chart that shows the answer.                                       |

## The conversation

| Code name            | Dutch UI text                        | Meaning                                                                                                                             |
| -------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| question             | vraag                                | The text that the user types in Dutch.                                                                                              |
| follow-up question   | vervolgvraag                         | A question about the same order file, after an earlier question.                                                                    |
| example question     | Probeer bijvoorbeeld                 | A question that the app suggests before the first answer or on the newest unsupported or help card. One click asks it.              |
| waiting question     | De AI-assistent kiest de berekening… | A question that waits for its answer. It is the last step of the conversation, until its answer card takes its place.               |
| earlier questions    | eerdere vragen                       | The questions before the current question, about the same order file.                                                               |
| conversation         | gesprek                              | The order file and all questions and answers about it. A new file starts a new one.                                                 |
| answer               | antwoord                             | The reply of the server to a question: answered, unsupported or help.                                                               |
| answer card          | —                                    | An answered question: the question as a quote, and a card with the choice of the agent, the summary, the chart and the explanation. |
| choice of the agent  | AI-assistent koos                    | The metric and the grouping that the agent chose for a question.                                                                    |
| summary              | —                                    | One Dutch sentence of the server with the answer, for example "Zwolle heeft het hoogste percentage te laat: 40% (4 van 10 orders)." |
| answer group         | —                                    | A group that answers the question: the highest or the lowest group. A tie has more than one. The API field is `isAnswer`.           |
| explanation          | uitleg                               | The Dutch text of the server that explains the method of the calculation. It does not give the answer.                              |
| unsupported question | niet beantwoorden                    | A question that the order file cannot answer, for example about revenue.                                                            |
| help question        | Wat kan ik vragen?                   | A question about what the user can ask. It needs no calculation.                                                                    |
| help card            | Je kunt vragen stellen over…         | The card of a help question. It tells which questions the user can ask, and it shows example questions.                             |
| missing data         | Er ontbreekt                         | The data that the order file needs for an unsupported question.                                                                     |
| agent                | AI-assistent                         | The Claude agent on the server. It chooses the metric and the grouping.                                                             |
| question error       | foutmelding                          | The message when the server gives no answer: its own error, no connection or other.                                                 |
| failed question      | —                                    | A question that got a question error. It comes back in the question field, so the user can send it again.                           |
| slow answer          | De server start op                   | An answer that takes more than 5 seconds. The server can then be starting.                                                          |

## Access

| Code name   | Dutch UI text | Meaning                                                                                                   |
| ----------- | ------------- | --------------------------------------------------------------------------------------------------------- |
| access code | toegangscode  | The code that the server needs in the header `X-Access-Code`.                                             |
| login page  | Inloggen      | The page that asks for the access code. No user account exists behind it.                                 |
| log out     | Uitloggen     | Remove the access code from the browser. The app then opens the login page.                               |
| auth        | —             | The part of the app that keeps, sends and asks for the access code: `core/auth/`. No user account exists. |

## Words that we do not use

| Do not use                       | Use           | Reason                                                          |
| -------------------------------- | ------------- | --------------------------------------------------------------- |
| CSV file, upload, dataset        | order file    | The domain is orders. "CSV-bestand" is only the UI text.        |
| location, store, vestiging       | branch        | `vestiging` is only the API value.                              |
| shipper, transporter, vervoerder | carrier       | `vervoerder` is only the API value.                             |
| prompt, query                    | question      | The user asks a question. The prompt is a detail of the server. |
| response, reply                  | answer        | Use "response" only for the HTTP response.                      |
| result, data                     | answer, group | ESLint blocks these generic names.                              |
| password, token, key             | access code   | The code is not the password of an account. No account exists.  |
