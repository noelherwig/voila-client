Feature: Order analysis
  The user selects an order file on the dashboard and asks a question about it in Dutch.
  The app shows the answer of the server in a bar chart.

  Rule: Select an order file
    The user chooses the file or drops it on the empty state. The app shows the name of the file.
    The app accepts only a file that ends in ".csv".

    Scenario: Show the empty state before an order file is selected
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      Then I see the text "Nog geen CSV-bestand"
      And I see the button "CSV-bestand kiezen"
      And the page has no accessibility violations

    Scenario: Show the name of the selected order file
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I select the order file "orders.csv"
      Then I see the order file "orders.csv"
      And I do not see the text "Nog geen CSV-bestand"
      And the page has no accessibility violations

    Scenario: Show the name of a dropped order file
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I drop the order file "orders.csv"
      Then I see the order file "orders.csv"
      And the page has no accessibility violations

    Scenario: Show the empty state again after a removal
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the order file "orders.csv"
      When I remove the order file
      Then I do not see an order file
      And I see the text "Nog geen CSV-bestand"
      And the page has no accessibility violations

    Scenario: Select the same order file again after a removal
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the order file "orders.csv"
      And I removed the order file
      When I select the order file "orders.csv"
      Then I see the order file "orders.csv"
      And the page has no accessibility violations

    Scenario: Reject a file that is not a CSV file
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I select the order file "orders.xlsx"
      Then I see the message "Kies een CSV-bestand."
      And I do not see an order file
      And the page has no accessibility violations

  Rule: Show the order file as the first step of the conversation
    The conversation starts with the order file. The step shows the name of the file and the
    number of orders, delivered orders and open orders.

    Scenario: Show the order counts of the order file
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I select the demo order file
      Then I see the order file "demo-orders.csv"
      And I see the text "112 orders · 100 geleverd · 12 open"
      And I do not see the table "Orders"
      And the page has no accessibility violations

    Scenario: Show a message for an order file without orders
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I select the order file "orders.csv"
      Then I see the text "Geen orders in dit bestand"
      And the page has no accessibility violations

  Rule: Show the orders in a panel
    The button "Orders bekijken" opens the table of the orders in a panel over the conversation.
    The table shows 10 orders on each page, readable column names and Dutch dates. An empty cell
    shows a dash.

    Scenario: Open the orders in a panel
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the demo order file
      When I choose "Orders bekijken"
      Then I see the dialog "Orders"
      And I see the table "Orders" with 10 orders
      And the page has no accessibility violations

    Scenario: Close the panel with the orders
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the demo order file
      And I chose "Orders bekijken"
      When I choose "Sluiten"
      Then I do not see the dialog "Orders"
      And I see the order file "demo-orders.csv"
      And the page has no accessibility violations

    Scenario: Show the first page of orders in the panel
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the demo order file
      When I choose "Orders bekijken"
      Then the table has the columns "Order ID, Vestiging, Vervoerder, Beloofde leverdatum, Werkelijke leverdatum"
      And the first order in the table is "ORD-1001"
      And I see the text "Pagina 1 van 12"
      And the page has no accessibility violations

    Scenario: Show the dates of an order in Dutch
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the demo order file
      When I choose "Orders bekijken"
      Then the first order in the table shows "ORD-1001, Eindhoven, BoxKoerier, 1 sep 2026, 1 sep 2026"
      And the page has no accessibility violations

    Scenario: Show an empty cell for an open order
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the demo order file
      And I chose "Orders bekijken"
      When I choose "Laatste"
      Then the first order in the table shows "ORD-1111, Eindhoven, Vlot Transport, 5 okt 2026, Leeg"
      And the page has no accessibility violations

    Scenario: Show the next page of orders
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the demo order file
      And I chose "Orders bekijken"
      When I choose "Volgende"
      Then the first order in the table is "ORD-1011"
      And I see the text "Pagina 2 van 12"
      And the page has no accessibility violations

  Rule: Remove the order file
    Before the first question, the app removes the order file at once. After a question, the app
    asks first, because the questions and the answers also disappear.

    Scenario: Ask before the removal of an order file with answers
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      When I remove the order file
      Then I see the dialog "CSV-bestand sluiten?"
      And I see the text "De vragen en antwoorden over orders.csv verdwijnen. Het bestand blijft op je computer staan."
      And the page has no accessibility violations

    Scenario: Keep the conversation after a cancelled removal
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      When I remove the order file
      And I choose "Annuleren"
      Then I see the order file "orders.csv"
      And I see 1 answer card
      And the page has no accessibility violations

    Scenario: Show the empty state after a confirmed removal
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      When I remove the order file
      And I choose "Sluiten"
      Then I see the text "Nog geen CSV-bestand"
      And I do not see an answer card
      And the page has no accessibility violations

  Rule: Ask a question about an order file
    The app shows the question field only after the selection of an order file. Enter sends the
    question, and Shift+Enter adds a new line. Before the first answer, the user can choose an
    example question. The app sends the order file and the question to the server. The chart shows
    the late count of each group, in the order of the server.

    Scenario: Do not show the question field before an order file is selected
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      Then I do not see the field "Stel een vraag over je orders"
      And the page has no accessibility violations

    Scenario: Show the question field after the selection of an order file
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I select the order file "orders.csv"
      Then I see the field "Stel een vraag over je orders"
      And the page has no accessibility violations

    Scenario: Hide the question field again after a removal
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And I selected the order file "orders.csv"
      When I remove the order file
      Then I do not see the field "Stel een vraag over je orders"
      And the page has no accessibility violations

    Scenario: Show the late orders per branch
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the chart shows "Utrecht" with 9 late orders
      And the page has no accessibility violations

    Scenario: Ask a question with the Enter key
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I type "Welke vestiging heeft de meeste orders te laat geleverd?" and press Enter
      Then the chart shows "Utrecht" with 9 late orders
      And the page has no accessibility violations

    Scenario: Ask an example question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I choose "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the chart shows "Utrecht" with 9 late orders
      And the page has no accessibility violations

    Scenario: Hide the example questions after the first answer
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I do not see the example questions
      And the page has no accessibility violations

    Scenario: Add a new line with Shift+Enter
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I select the order file "orders.csv"
      And I type "Welke vestiging" and press Shift+Enter
      Then the question field shows a new line after "Welke vestiging"
      And I do not see a chart
      And the page has no accessibility violations

    Scenario: Show the branch with the most late orders at the top
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the first bar of the chart is "Utrecht"
      And the page has no accessibility violations

    Scenario: Log in again after a wrong access code
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server rejects the access code
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the message "De toegangscode is onjuist. Log opnieuw in."
      And I am on the page "/login"
      And the page has no accessibility violations

  Rule: Show the question while it waits for its answer
    The app shows the question at once as the last step of the conversation. The question field is
    then empty. After an error, the question is back in the field, so the user can send it again.

    Scenario: Show the question while it waits for its answer
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers slowly
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the last step of the conversation is the waiting question "Welke vestiging heeft de meeste orders te laat geleverd?"
      And I see the text "De AI-assistent kiest de berekening…"
      And the page has no accessibility violations

    Scenario: Show an example question while it waits for its answer
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers slowly
      When I select the order file "orders.csv"
      And I choose "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the last step of the conversation is the waiting question "Welke vestiging heeft de meeste orders te laat geleverd?"
      And the page has no accessibility violations

    Scenario: Clear the question field when the user sends the question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers slowly
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the question field is empty
      And I cannot change the question
      And the page has no accessibility violations

    Scenario: Replace the waiting question with its answer
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the answer card "Welke vestiging heeft de meeste orders te laat geleverd?"
      And I do not see a waiting question
      And the page has no accessibility violations

    Scenario: Put the question back in the field after an error
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server cannot be reached
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the message "De server is niet bereikbaar. Probeer het later opnieuw."
      And the question field shows "Welke vestiging heeft de meeste orders te laat geleverd?"
      And I do not see a waiting question
      And the page has no accessibility violations

  Rule: Show the late percentage
    When the agent chooses the late percentage, the chart shows the late percentage of each group.
    Each bar also shows the late orders and the delivered orders.

    Scenario: Show the late percentage per branch
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late percentage per branch
      When I select the order file "orders.csv"
      And I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then the chart shows "Zwolle" with 40%
      And the page has no accessibility violations

    Scenario: Show the order count with each percentage
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late percentage per branch
      When I select the order file "orders.csv"
      And I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then the chart shows "4 van 10 orders" for "Zwolle"
      And the page has no accessibility violations

    Scenario: Show the branch with the highest percentage at the top
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late percentage per branch
      When I select the order file "orders.csv"
      And I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then the first bar of the chart is "Zwolle"
      And the page has no accessibility violations

  Rule: Explain the calculation
    The card shows the explanation of the server in a muted footer. Under the chart, the card shows
    how many delivered orders count and how many open orders do not count.

    Scenario: Show the explanation of the calculation
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the explanation of the answer
      And the page has no accessibility violations

    Scenario: Show the orders that count in the calculation
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the answer card shows "Op basis van 100 geleverde orders. 12 open orders tellen niet mee."
      And the page has no accessibility violations

  Rule: Show the answer in a card
    The app shows each answer in a card. The question is the heading above the card, as a quote. The
    card shows the choice of the agent: the metric and the grouping of the answer.

    Scenario: Show the question as the heading above the card
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the answer card has the heading "Welke vestiging heeft de meeste orders te laat geleverd?"
      And the page has no accessibility violations

    Scenario: Show the choice of the late count
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the choice "AI-assistent koos: aantal te laat per vestiging"
      And the page has no accessibility violations

    Scenario: Show the choice of the late percentage
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late percentage per branch
      When I select the order file "orders.csv"
      And I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then I see the choice "AI-assistent koos: percentage te laat per vestiging"
      And the page has no accessibility violations

  Rule: Show the answer at a glance
    Under the choice of the agent, the card shows the summary of the server: the answer in one
    sentence. The chart highlights the bar of each group that answers the question.

    Scenario: Show the summary of the server under the question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late percentage per branch
      When I select the order file "orders.csv"
      And I ask "Bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then the answer card shows "Zwolle heeft het hoogste percentage te laat: 40% (4 van 10 orders)."
      And the page has no accessibility violations

  Rule: Ask a follow-up question
    The app keeps the order file after an answer. It sends the earlier questions with each new
    question.

    Scenario: Ask a follow-up question without a second upload
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      And the server answers with the late percentage per branch
      When I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then the chart shows "Zwolle" with 40%
      And the page has no accessibility violations

    Scenario: Send the earlier questions with a follow-up question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      And the server answers with the late percentage per branch
      When I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then the server receives "Welke vestiging heeft de meeste orders te laat geleverd?" as an earlier question
      And the page has no accessibility violations

  Rule: Keep each answer in the conversation
    The app shows each question with its answer in the conversation. A new answer comes under the
    earlier answers. A new order file starts an empty conversation.

    Scenario: Keep the first answer after a follow-up question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      And the server answers with the late percentage per branch
      When I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then I see 2 answer cards
      And the answer card "Welke vestiging heeft de meeste orders te laat geleverd?" shows "Utrecht" with 9 late orders
      And the answer card "En bij welke vestiging is het percentage te late leveringen het hoogst?" shows "Zwolle" with 40%
      And the page has no accessibility violations

    Scenario: Keep an unsupported question in the conversation
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      And the server answers that the revenue is missing
      When I ask "Wat is de omzet per vestiging?"
      Then I see the answer card "Welke vestiging heeft de meeste orders te laat geleverd?"
      And I see that the question "Wat is de omzet per vestiging?" cannot be answered
      And the page has no accessibility violations

    Scenario: Ask a follow-up question after the first answer
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the field "Stel een vervolgvraag"
      And the page has no accessibility violations

    Scenario: Add no card for a question error
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      And the server answers with the error "Te veel vragen. Probeer het over een uur opnieuw." and status 429
      When I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
      Then I see the message "Te veel vragen. Probeer het over een uur opnieuw."
      And I see 1 answer card
      And the page has no accessibility violations

    Scenario: Start an empty conversation with a new order file
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      When I remove the order file
      And I choose "Sluiten"
      And I select the order file "other-orders.csv"
      Then I do not see an answer card
      And the page has no accessibility violations

  Rule: Show the missing data
    The order file cannot answer some questions, for example about the revenue. The app then shows
    the missing data without a chart. The newest card also shows example questions that the order
    file can answer.

    Scenario: Show the missing data for an unsupported question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers that the revenue is missing
      When I select the order file "orders.csv"
      And I ask "Wat is de omzet per vestiging?"
      Then I see that the question "Wat is de omzet per vestiging?" cannot be answered
      And I see the text "Er ontbreekt: omzet per order."
      And the page has no accessibility violations

    Scenario: Show no chart for an unsupported question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      And I asked "Welke vestiging heeft de meeste orders te laat geleverd?" about the order file "orders.csv"
      And the server answers that the revenue is missing
      When I ask "Wat is de omzet per vestiging?"
      Then I see that the question "Wat is de omzet per vestiging?" cannot be answered
      And the card of the question "Wat is de omzet per vestiging?" shows no chart
      And the page has no accessibility violations

    Scenario: Show no missing data when the server names none
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers that unknown data is missing
      When I select the order file "orders.csv"
      And I ask "Wat is de omzet per vestiging?"
      Then I see that the question "Wat is de omzet per vestiging?" cannot be answered
      And I do not see the missing data
      And the page has no accessibility violations

    Scenario: Ask an example question after an unsupported question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers that the revenue is missing
      And I asked "Wat is de omzet per vestiging?" about the order file "orders.csv"
      And the server answers with the late orders per branch
      When I choose "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the answer card "Welke vestiging heeft de meeste orders te laat geleverd?"
      And the chart shows "Utrecht" with 9 late orders
      And the page has no accessibility violations

    Scenario: Hide the example questions of an older unsupported question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers that the revenue is missing
      And I asked "Wat is de omzet per vestiging?" about the order file "orders.csv"
      And the server answers with the late orders per branch
      When I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the answer card "Welke vestiging heeft de meeste orders te laat geleverd?"
      And I see that the question "Wat is de omzet per vestiging?" cannot be answered
      And the card of the question "Wat is de omzet per vestiging?" shows no example questions
      And the page has no accessibility violations

  Rule: Show what the user can ask
    The user can ask what the app can do. The app then shows a help card. The newest card also shows
    example questions that the order file can answer.

    Scenario: Show the help card for a help question
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers that the user asks for help
      When I select the order file "orders.csv"
      And I ask "Wat kan ik vragen?"
      Then I see the help card "Wat kan ik vragen?"
      And the page has no accessibility violations

    Scenario: Ask an example question from the help card
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers that the user asks for help
      And I asked "Wat kan ik vragen?" about the order file "orders.csv"
      And the server answers with the late orders per branch
      When I choose "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the answer card "Welke vestiging heeft de meeste orders te laat geleverd?"
      And I see the help card "Wat kan ik vragen?"
      And the card of the question "Wat kan ik vragen?" shows no example questions
      And the page has no accessibility violations

  Rule: Show errors and slow answers
    The server can fail or answer slowly. The app shows the Dutch message of the server unchanged, or
    a general message. After 5 seconds, the app tells the user that the server can need a minute to
    start.

    Scenario: Show the message of the server for an error
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers with the error "Te veel vragen. Probeer het over een uur opnieuw." and status 429
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the message "Te veel vragen. Probeer het over een uur opnieuw."
      And the page has no accessibility violations

    Scenario: Show a message when the server cannot be reached
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server cannot be reached
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the message "De server is niet bereikbaar. Probeer het later opnieuw."
      And the page has no accessibility violations

    Scenario: Show a general message for an unknown error
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server fails without an error message
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the message "Er ging iets mis. Probeer het later opnieuw."
      And the page has no accessibility violations

    Scenario: Show that the server starts during a slow answer
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      And the server answers slowly
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      And 5 seconds pass
      Then I see the message "De server start op. Dit kan een minuut duren."
      And the page has no accessibility violations
