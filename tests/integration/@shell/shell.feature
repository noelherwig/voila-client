Feature: Shell
  The shell shows the sidebar, the header with the heading of the page, and the routed page.

  Rule: Sidebar
    The sidebar shows the app name, the tagline and the menu. The trigger hides and shows the
    sidebar.

    Scenario: The sidebar shows the app name, the tagline and the menu
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      Then I see the link "Voilà AI Dashboard"
      And I see the text "Voor de juiste zet."
      And I see the link "Dashboard" in the menu
      And the menu marks "Dashboard" as the current page
      And the page has no accessibility violations

    Scenario: Hide the sidebar on a large screen
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I choose "Menu"
      Then I do not see the link "Dashboard" in the menu
      And the page has no accessibility violations

    Scenario: Open the sidebar on a small screen
      Given I open the dashboard on a small screen
      And I logged in with the access code "obvious-fake-access-code"
      When I choose "Menu"
      Then I see the link "Dashboard" in the menu
      And I see the button "Uitloggen"
      And the page has no accessibility violations

  Rule: Skip link
    A keyboard user can skip the sidebar. The skip link moves the focus to the main content.

    Scenario: The skip link moves the focus to the main content
      Given I open the dashboard
      And I logged in with the access code "obvious-fake-access-code"
      When I follow the link "Naar de inhoud" with the keyboard
      Then the main content has the focus
      And the page has no accessibility violations
