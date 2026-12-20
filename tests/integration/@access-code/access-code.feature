Feature: Save the access code
  The server needs an access code for each question. The user saves the code on the dashboard.
  The app keeps the code in the browser and shows the order file part after the save.

  Scenario: Ask for the access code on the first visit
    Given I open the dashboard
    Then I see the field "Typ de toegangscode"
    And I see the hint "Je krijgt de code van de beheerder."
    And the page has no accessibility violations

  Scenario: Show the order file part after I save the access code
    Given I open the dashboard
    When I save the access code "obvious-fake-access-code"
    Then I see the field "CSV-bestand kiezen"
    And the page has no accessibility violations

  Scenario: Keep the access code after a reload
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    When I reload the page
    Then I see the field "CSV-bestand kiezen"
    And I do not see the field "Typ de toegangscode"
    And the page has no accessibility violations

  Scenario: Do not save an empty access code
    Given I open the dashboard
    When I save the access code ""
    Then I see the message "Vul de toegangscode in."
    And I do not see the hint "Je krijgt de code van de beheerder."
    And the page has no accessibility violations

  Scenario: Change the access code
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    When I choose "Toegangscode wijzigen"
    Then I see the field "Typ de toegangscode"
    And the page has no accessibility violations

  Scenario: Keep the access code when I cancel the change
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    And I chose "Toegangscode wijzigen"
    When I choose "Annuleren"
    Then I see the field "CSV-bestand kiezen"
    And the page has no accessibility violations
