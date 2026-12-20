Feature: Log in with the access code
  The server needs an access code for each question. The login page asks for the code.
  The app keeps the code in the browser. No account exists behind the login.

  Scenario: Open the login page on the first visit
    Given I open the dashboard
    Then I am on the page "/login"
    And the main heading is "Inloggen"
    And the page has no accessibility violations

  Scenario: Open the dashboard after I log in
    Given I open the dashboard
    When I log in with the access code "obvious-fake-access-code"
    Then I see the button "CSV-bestand kiezen"
    And the page has no accessibility violations

  Scenario: Stay logged in after a reload
    Given I open the dashboard
    And I logged in with the access code "obvious-fake-access-code"
    When I reload the page
    Then I see the button "CSV-bestand kiezen"
    And the page has no accessibility violations

  Scenario: Do not log in with an empty access code
    Given I open the dashboard
    When I log in with the access code ""
    Then I see the message "Vul de toegangscode in."
    And the page has no accessibility violations

  Scenario: Open the dashboard from the login page when I am logged in
    Given I open the dashboard
    And I logged in with the access code "obvious-fake-access-code"
    When I open the page "/login"
    Then I see the button "CSV-bestand kiezen"
    And the page has no accessibility violations

  Scenario: Log out
    Given I open the dashboard
    And I logged in with the access code "obvious-fake-access-code"
    When I choose "Uitloggen"
    Then I am on the page "/login"
    And the page has no accessibility violations
