Feature: Order analysis with the real server
  The user asks the two questions of the client about the demo order file. The real server and
  the agent answer them.

  Scenario: Ask the late orders and the late percentage per branch of the demo order file
    # The demo order file has 100 delivered orders and 12 open orders.
    Given I open the dashboard
    And I saved the access code of the server
    When I select the demo order file
    And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
    Then the chart shows "Utrecht" with 9 late orders
    And the chart shows "Eindhoven" with 6 late orders
    And the chart shows "Zwolle" with 4 late orders
    And the first bar of the chart is "Utrecht"
    And the explanation shows "100 geleverde orders tellen mee"
    And the explanation shows "12 open orders tellen niet mee"
    When I ask "En bij welke vestiging is het percentage te late leveringen het hoogst?"
    Then the chart shows "Zwolle" with 40%
    And the chart shows "4 van 10 orders" for "Zwolle"
    And the first bar of the chart is "Zwolle"
    And I see the earlier question "Welke vestiging heeft de meeste orders te laat geleverd?"
    And the page has no accessibility violations
