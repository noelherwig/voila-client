# Roadmap

This file lists the work that is out of scope for this proof of concept. Each item tells what we
would do with more time, and why we did not do it now.

The scope of this version is the brief: a user selects an order file and asks questions about late
deliveries per branch or per carrier.

| Improvement          | What we would do                                                                                          | Why it is not in this version                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Login                | Replace the access code with a login and a user account on the server.                                    | A login takes more time than the case allows. The access code protects the API budget for now. |
| Other file formats   | Let the agent map the columns of a different order file to the known columns.                             | The brief limits the proof of concept to one CSV format.                                       |
| Other clients        | Keep the metrics, the groupings and the column names in a configuration for each client.                  | One client is enough to show the idea.                                                         |
| Revenue              | Add a revenue metric when the order file has a revenue column.                                            | The demo file has no revenue column. The app shows the missing data instead.                   |
| More metrics         | Add metrics such as the average delay in days, and groupings such as the month.                           | The two client questions need only the late count and the late percentage.                     |
| Answer history       | Show the earlier answers, not only the earlier questions.                                                 | One answer on the screen keeps the demo clear.                                                 |
| Stored conversations | Store the order file and the conversation on the server. The client then sends the file one time.         | The server is stateless. The demo file is small, so a new upload for each question is cheap.   |
| Generated contract   | Let the server publish an OpenAPI schema. Generate the client types from it, and let CI find differences. | The contract has one endpoint. The e2e scenarios find a contract that no longer matches.       |
| Export               | Export the chart and the explanation as an image or a PDF for the client.                                 | The demo shows the dashboard on the screen.                                                    |
| Example questions    | Show example questions as buttons in the empty answer.                                                    | It is an extra part. The user can type the questions.                                          |
| Design system        | Review, test and document the UI components one time in a design system.                                  | A design system is a separate product. ADR-0001 accepts the generated Spartan components.      |
