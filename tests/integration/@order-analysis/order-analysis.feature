Feature: Order analysis
  The user selects an order file on the dashboard and asks a question about it in Dutch.
  The app shows the answer of the server in a bar chart.

  Rule: Select an order file
    The app shows the name of the file. The app accepts only a file that ends in ".csv".

    Scenario: Show the name of the selected order file
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      When I select the order file "orders.csv"
      Then I see the order file "orders.csv"
      And the page has no accessibility violations

    Scenario: Replace the order file with a different file
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      And I selected the order file "orders.csv"
      When I select the order file "other-orders.csv"
      Then I see the order file "other-orders.csv"
      And the page has no accessibility violations

    Scenario: Remove the order file
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      And I selected the order file "orders.csv"
      When I remove the order file
      Then I do not see an order file
      And the page has no accessibility violations

    Scenario: Select the same order file again after a removal
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      And I selected the order file "orders.csv"
      And I removed the order file
      When I select the order file "orders.csv"
      Then I see the order file "orders.csv"
      And the page has no accessibility violations

    Scenario: Reject a file that is not a CSV file
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      When I select the order file "orders.xlsx"
      Then I see the message "Kies een CSV-bestand."
      And I do not see an order file
      And the page has no accessibility violations

  Rule: Ask a question about an order file
    The app sends the order file and the question to the server. The chart shows the late count
    of each group, in the order of the server.

    Scenario: Show the late orders per branch
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the chart shows "Utrecht" with 9 late orders
      And the page has no accessibility violations

    Scenario: Show the branch with the most late orders at the top
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the first bar of the chart is "Utrecht"
      And the page has no accessibility violations

    Scenario: Show the chart in the width of the page
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      And the server answers with the late orders per branch
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then the chart shows "Utrecht" with 9 late orders
      And the page does not scroll sideways
      And the page has no accessibility violations

    Scenario: Ask for a file before the question
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      When I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the message "Kies eerst een CSV-bestand."
      And the page has no accessibility violations

    Scenario: Ask for the access code again after a wrong code
      Given I open the dashboard
      And I saved the access code "obvious-fake-access-code"
      And the server rejects the access code
      When I select the order file "orders.csv"
      And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
      Then I see the message "De toegangscode is onjuist."
      And I see the field "Toegangscode"
      And the page has no accessibility violations
