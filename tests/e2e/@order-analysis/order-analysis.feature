Feature: Order analysis with the real server
  The user asks the three questions of the client about the demo order file. The real server and
  the agent answer them. The demo order file cannot answer the question about the revenue.
  The server also rejects an order file without a required column.

  Scenario: Ask the three questions of the client about the demo order file
    # The demo order file has 100 delivered orders and 12 open orders.
    Given I open the dashboard
    And I logged in with the access code of the server
    When I select the demo order file
    And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
    Then the chart shows "Utrecht" with 9 late orders
    And the chart shows "Eindhoven" with 6 late orders
    And the chart shows "Zwolle" with 4 late orders
    And the first bar of the chart is "Utrecht"
    And I see the choice "AI-assistent koos: aantal te laat per vestiging"
    And the answer card shows "Op basis van 100 geleverde orders. 12 open orders tellen niet mee."
    When I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
    Then the chart shows "Zwolle" with 40%
    And the chart shows "4 van 10 orders" for "Zwolle"
    And the first bar of the chart is "Zwolle"
    And the answer card shows "Zwolle heeft het hoogste percentage te laat: 40% (4 van 10 orders)."
    And I see the choice "AI-assistent koos: percentage te laat per vestiging"
    And I see the earlier question "Welke vestiging heeft de meeste orders te laat geleverd?"
    When I ask "Wat is de omzet per vestiging?"
    Then I see that the question cannot be answered
    And I do not see a chart
    And I see the earlier question "En bij welke vestiging is het percentage te late leveringen het hoogst?"
    And the page has no accessibility violations

  Scenario: Show the error of the server for an order file without a required column
    Given I open the dashboard
    And I logged in with the access code of the server
    When I select the demo order file without the column "vestiging"
    And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
    Then I see the message "Het bestand mist de kolommen: vestiging."
    And the page has no accessibility violations
