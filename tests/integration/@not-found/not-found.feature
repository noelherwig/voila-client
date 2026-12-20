Feature: Not-found page
  An unknown URL shows a not-found page. The page has a link back to the home page.

  Scenario: An unknown URL shows the not-found page
    Given I open the page "/does-not-exist"
    Then the main heading is "Pagina niet gevonden"
    And the page has no accessibility violations

  Scenario: The back link opens the home page
    Given I open the page "/does-not-exist"
    When I follow the link "Naar de startpagina"
    Then I am on the page "/"
    And the main heading is "Voilà AI Dashboard"
    And the page has no accessibility violations
