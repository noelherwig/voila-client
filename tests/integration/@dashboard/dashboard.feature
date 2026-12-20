Feature: Dashboard
  The dashboard is the start page after the login.

  Scenario: The dashboard shows the app name
    Given I open the dashboard
    And I logged in with the access code "obvious-fake-access-code"
    Then the page title is "Voilà AI Dashboard"
    And the main heading is "Voilà AI Dashboard"
    And the page has no accessibility violations
