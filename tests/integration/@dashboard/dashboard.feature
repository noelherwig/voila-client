Feature: Dashboard
  The dashboard is the start page after the login.

  Scenario: The dashboard shows its heading
    Given I open the dashboard
    And I logged in with the access code "obvious-fake-access-code"
    Then the page title is "Voilà AI Dashboard"
    And the main heading is "Dashboard"
    And the page has no accessibility violations
