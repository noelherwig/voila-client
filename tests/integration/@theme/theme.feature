Feature: Theme
  A visitor can choose a light or a dark theme. Before the visitor chooses,
  the theme follows the operating system ("Systeem").

  Scenario: Before a choice, the theme follows the light color scheme
    Given my operating system prefers the light color scheme
    When I open the home page
    Then the dark theme is not active
    And the page has no accessibility violations

  Scenario: Before a choice, the theme follows the dark color scheme
    Given my operating system prefers the dark color scheme
    When I open the home page
    Then the dark theme is active
    And the page has no accessibility violations

  Scenario: The visitor chooses the dark theme
    Given my operating system prefers the light color scheme
    And I open the home page
    When I choose the "Donker" theme
    Then the dark theme is active
    And the page has no accessibility violations

  Scenario: The theme choice stays after a reload
    Given my operating system prefers the light color scheme
    And I open the home page
    And I choose the "Donker" theme
    When I reload the page
    Then the dark theme is active
    And the page has no accessibility violations
