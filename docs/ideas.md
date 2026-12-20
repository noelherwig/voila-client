# Ideas

This file lists ideas that nobody has decided on. An idea is not a plan. The project owner moves
an idea to the [roadmap](roadmap.md) or removes it.

| Idea                 | What we would do                                                                                  | Why it can help                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Other file formats   | Let the agent map the columns of a different order file to the known columns.                     | The brief limits the proof of concept to one CSV format. Other files then work.  |
| Other clients        | Keep the metrics, the groupings and the column names in a configuration for each client.          | The brief asks what changes when another client uses the tool tomorrow.          |
| Revenue              | Add a revenue metric when the order file has a revenue column.                                    | The client asks for the revenue per branch. The demo file has no revenue column. |
| More metrics         | Add metrics such as the average delay in days, and groupings such as the month.                   | A client can ask more questions about the same file.                             |
| Answer history       | Show the earlier answers, not only the earlier questions.                                         | The user can compare the answers of a conversation.                              |
| Stored conversations | Store the order file and the conversation on the server. The client then sends the file one time. | A large file then goes to the server only one time.                              |
| Export               | Export the chart and the explanation as an image or a PDF for the client.                         | The client can keep the answer after the intake.                                 |
| Example questions    | Show example questions as buttons in the empty answer.                                            | A new user sees which questions the app can answer.                              |
| Nightly build        | Build `main` each night and run the e2e scenarios against the real server.                        | A change of voila-server does not start a run in this repository.                |
| Order status         | Show "te laat", "op tijd" or "open" for each order in the order table.                            | The user sees which orders count as late. The server must then send the status.  |
| Contract check       | Check the fixtures of the integration scenarios against `src/open-api/voila-server.ts`.           | A pull request then finds a change of the API contract, without the real server. |
