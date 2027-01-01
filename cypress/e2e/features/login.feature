Feature: Login page

    Scenario: Successful login
        Given A web browser is at the login page
        When A user logs in with valid credentials
        Then The "/dashboard" page is displayed

    Scenario: Incorrect login
        Given A web browser is at the login page
        When A user provides incorrect credentials, and clicks on the login button
            | username        | password     |
            | cypress-no-user | testPassword |
        Then The login message "Invalid username or password" is displayed

    Scenario: Empty login
        Given A web browser is at the login page
        When A user clicks on the login button
        Then The login message "Username is required." is displayed
        And The login message "Password is required." is displayed

    Scenario Outline: Login without a <missing>
        Given A web browser is at the login page
        When A user logs in with only a <given>
        Then The login message "<message>" is displayed

        Examples:
            | missing  | given    | message               |
            | username | password | Username is required. |
            | password | username | Password is required. |

    # The valid login at the end also resets the account's failed login count (5 in a row lock it).
    Scenario: Wrong password for a real account
        Given A web browser is at the login page
        When A user logs in with a wrong password
        Then The login message "Invalid username or password" is displayed
        And The "/login" page is displayed
        When A user logs in with valid credentials
        Then The "/dashboard" page is displayed

    Scenario: Login does not send the user to another website
        Given A logged out user opens the "/login?returnUrl=https://example.com/" page
        When A user logs in with valid credentials
        Then The "/dashboard" page is displayed

    Scenario Outline: A member cannot open <page>
        Given A user is logged in and at the "<page>" page
        Then The "/unauthorized" page is displayed

        Examples:
            | page       |
            | /users     |
            | /developer |

    Scenario: Login returns to the page that asked for it
        Given A logged out user opens the "/calendar" page
        Then The "/login" page is displayed
        When A user logs in with valid credentials
        Then The "/calendar" page is displayed

    Scenario: Logout
        Given A user is logged in and at the "/dashboard" page
        When A user clicks on the menu and selects "Logout"
        Then The "/" page is displayed
        And The "/dashboard" page asks for a login
