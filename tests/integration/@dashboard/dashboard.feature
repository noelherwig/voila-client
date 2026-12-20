Feature: Dashboard
  The dashboard is the first page that a visitor sees.

  Scenario: The dashboard shows the app name
    Given I open the dashboard
    Then the page title is "Voilà AI Dashboard"
    And the main heading is "Voilà AI Dashboard"
    And the page has no accessibility violations
