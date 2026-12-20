Feature: Order analysis with the real server
  The user asks the first question of the client about the demo order file. The real server and
  the agent answer it.

  Scenario: Show the late orders per branch of the demo order file
    Given I open the dashboard
    And I saved the access code of the server
    When I select the demo order file
    And I ask "Welke vestiging heeft de meeste orders te laat geleverd?"
    Then the chart shows "Utrecht" with 9 late orders
    And the chart shows "Eindhoven" with 6 late orders
    And the chart shows "Zwolle" with 4 late orders
    And the first bar of the chart is "Utrecht"
    And the page has no accessibility violations
