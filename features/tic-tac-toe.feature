# language: en
@tic-tac-toe @server-index
Feature: Tic-Tac-Toe web app (server/index.html)
  As a player
  I want to manage my account, play games, and review history
  So that I can enjoy a small automated-test-friendly game

  # --- Core regression (TC01–TC10) ---

  @smoke @auth
  Scenario: TC01 — Register new user
    Given I open the Tic-Tac-Toe app
    When I register with a new unique username
    Then I am on the Play view
    And I see a greeting with my username
    And a user session is stored locally

  @auth @validation
  Scenario: TC02 — Register existing user
    Given I open the Tic-Tac-Toe app
    And I have registered a user
    When I log out and try to register the same username again
    Then I see an auth error
    And I remain on the registration form

  @auth
  Scenario: TC03 — Log in existing user
    Given I open the Tic-Tac-Toe app
    And a user account exists
    When I log out and log in with that username
    Then I am on the Play view
    And I see a greeting with my username

  @game
  Scenario: TC04 — Start new game
    Given I am logged in on the Play view
    And I have made at least one move on the board
    When I start a new game
    Then the board is empty
    And it is my turn

  @game @difficulty
  Scenario: TC05 — Change difficulty during a game (confirm)
    Given I am logged in on the Play view
    And a game is in progress with at least one move
    When I change the difficulty and accept the confirmation
    Then the board is reset to empty
    And it is my turn

  @game @hint
  Scenario: TC06 — Hint button highlights a cell
    Given I am logged in on the Play view
    When I request a hint
    Then exactly one cell is highlighted as the suggested move

  @history
  Scenario: TC07 — History shows win, loss, and draw
    Given stored user data contains three finished games with win, loss, and draw
    When I open the History view
    Then the table lists three rows
    And each row has a date, difficulty, and result
    And results match win, loss, and draw respectively

  @profile
  Scenario: TC08 — Update profile name
    Given I am logged in
    When I open Profile, change my display name, and save
    Then I see a success message
    When I reload and open Profile again
    Then the saved name is shown
    And local user data contains the new name

  @account
  Scenario: TC09 — Delete account
    Given I am logged in on the Profile view
    When I confirm account deletion
    Then I see the auth form
    And all user records are removed from local storage

  @settings
  Scenario: TC10 — Theme and language persist across navigation
    Given I open the Tic-Tac-Toe app
    When I switch to dark theme and Persian language
    Then the document uses dark theme and Persian locale
    When I open the app URL again in the same session
    Then dark theme and Persian language are still applied

  # --- Session & settings (extended) ---

  @session
  Scenario: Refresh keeps session; default view is Play
    Given I am logged in
    And I navigate to the Profile view
    When I refresh the page
    Then I am still logged in
    And the Play view is shown
    And a session entry still exists in local storage

  @settings
  Scenario: Theme persists after reload (dark and light)
    Given I open the Tic-Tac-Toe app
    When I switch to dark theme and reload
    Then dark theme is still active
    When I switch back to light theme and reload
    Then light theme is still active

  @settings @i18n
  Scenario: Language persists after reload (RTL and document title)
    Given I open the Tic-Tac-Toe app
    When I select Persian
    Then the html element has lang "fa" and dir "rtl"
    And the document title is not the English app title
    When I reload the page
    Then Persian remains selected
    And the html element still has lang "fa" and dir "rtl"
    And the document title is still not the English app title

  # --- Difficulty ---

  @game @difficulty
  Scenario: Change difficulty before first move (no confirm)
    Given I am logged in on the Play view
    And no moves have been played
    When I change the difficulty level
    Then no confirmation dialog is required for this change
    And the board stays empty
    And the selected difficulty matches my choice
    And it is my turn

  @game @difficulty
  Scenario: Cancel difficulty change during a game
    Given I am logged in with a game in progress
    When I attempt to change difficulty but dismiss the confirmation
    Then the board state is unchanged
    And the difficulty selection reverts to the previous level

  # --- Board rules ---

  @game
  Scenario: Cannot play on an occupied cell
    Given I am logged in on the Play view
    When I make a move on a cell
    And the computer responds
    Then that cell stays marked with my symbol
    And additional clicks on that cell do not change the board

  @game
  Scenario: Cannot play after game end until new game
    Given I am logged in on the Play view
    And a full game has finished
    Then all cells are disabled
    And the hint control is disabled
    And clicks do not change the finished board
    When I start a new game
    Then the board is empty and playable again

  @game @hint
  Scenario: Hint, play suggested move, and hint after game over
    Given I am logged in on the Play view
    When I use hint and play on the highlighted cell
    Then the game continues with my turn when applicable
    When I play until the game ends
    Then the hint button is disabled
    And further hint actions do not re-enable it

  # --- History ---

  @history
  Scenario: One history row per completed game
    Given I am logged in on the Play view
    When I complete one full game at the current difficulty
    And I open History
    Then exactly one history row exists
    And the row shows a result and the difficulty used
    And local history storage length is one

  @history
  Scenario: Clear history confirmation
    Given I am logged in and have at least one history row
    When I choose to clear history but cancel the confirmation
    Then history rows are unchanged
    When I clear history and accept the confirmation
    Then the empty-history state is shown
    And stored history length is zero

  # --- Profile & account ---

  @profile @validation
  Scenario: Reject profile rename to an existing username
    Given two distinct user accounts exist
    When I log in as the first user
    And I try to rename my profile to the second user's name
    Then I see a profile error
    And the error is non-empty

  @account @auth
  Scenario: Deleted account cannot log in and data is gone
    Given I am logged in
    When I delete my account from Profile
    Then I see the auth form
    When I attempt to log in with the deleted username
    Then I see an auth error
    And the users map in local storage is empty

  @auth @session
  Scenario: Logout ends session
    Given I am logged in
    When I log out
    Then the navigation bar is hidden
    And I see the auth form
    And the session key is cleared in local storage
    When I reload the page
    Then I still see the auth form
    And I am not logged in

  # --- Auth validation ---

  @auth @validation
  Scenario: Registration rejects empty or too-short names
    Given I open the Tic-Tac-Toe app
    When I try to register with an empty name
    Then I see an auth error
    When I try to register with a too-short name
    Then I see an auth error

  @auth @validation
  Scenario: Login rejects empty or too-short names
    Given I open the Tic-Tac-Toe app
    And I switch to login mode
    When I try to log in with an empty name
    Then I see an auth error
    When I try to log in with a too-short name
    Then I see an auth error
