Feature: Select an order file
  The user selects the order file on the dashboard. The app shows the name of the file.
  The app accepts only a file that ends in ".csv".

  Scenario: Show the name of the selected order file
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    When I select the order file "orders.csv"
    Then I see the order file "orders.csv"
    And the page has no accessibility violations

  Scenario: Replace the order file with a different file
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    And I selected the order file "orders.csv"
    When I select the order file "other-orders.csv"
    Then I see the order file "other-orders.csv"
    And the page has no accessibility violations

  Scenario: Remove the order file
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    And I selected the order file "orders.csv"
    When I remove the order file
    Then I do not see an order file
    And the page has no accessibility violations

  Scenario: Select the same order file again after a removal
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    And I selected the order file "orders.csv"
    And I removed the order file
    When I select the order file "orders.csv"
    Then I see the order file "orders.csv"
    And the page has no accessibility violations

  Scenario: Reject a file that is not a CSV file
    Given I open the dashboard
    And I saved the access code "obvious-fake-access-code"
    When I select the order file "orders.xlsx"
    Then I see the message "Kies een CSV-bestand."
    And I do not see an order file
    And the page has no accessibility violations
