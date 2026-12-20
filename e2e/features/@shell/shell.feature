Feature: Skip link
  A keyboard user can skip the header. The skip link moves the focus to the main content.
  The browser stays on the current page.

  Scenario: The skip link moves the focus to the main content of a deep page
    Given I open the page "/does-not-exist"
    When I follow the link "Skip to content" with the keyboard
    Then I am on the page "/does-not-exist"
    And the main content has the focus
    And the page has no accessibility violations
