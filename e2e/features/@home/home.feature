Feature: Home page
  The home page is the first page that a visitor sees.

  Scenario: The home page shows the app name
    Given I open the home page
    Then the page title is "Angular Spartan Template"
    And the main heading is "Angular Spartan Template"
    And the page has no accessibility violations
