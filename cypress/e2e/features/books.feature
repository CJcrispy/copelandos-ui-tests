Feature: Books collection

    Background:
        Given A logged in user is at the "books" collection

    Scenario: Add a book
        When A user adds a new item
        Then The page of the new item shows its details

    Scenario: A title is required
        When A user saves a new item without a title
        Then The form error "Title is required." is displayed

    Scenario: Find a book by title
        When A user adds a new item
        And A user searches the collection for the new item
        Then The new item is listed

    Scenario: Edit a book
        When A user adds a new item
        And A user changes the "status" to "Reading"
        Then The page of the new item shows "Reading"

    Scenario: A title cannot be only spaces
        When A user saves a new item with the "title" "   "
        Then The form error "Title is required." is displayed
        And No item is saved

    Scenario: A title cannot be longer than 255 characters
        When A user saves a new item with a title of 256 characters
        Then The form error "<=255 characters" is displayed
        And No item is saved

    Scenario Outline: "<link>" is not accepted as a picture link
        When A user saves a new item with the "cover" "<link>"
        Then The form error "Enter a full link, starting with https://" is displayed
        And No item is saved

        Examples:
            | link                |
            | not a link          |
            | javascript:alert(1) |

    Scenario: Cancel does not save
        When A user fills in a new item and cancels
        Then The form is closed
        And No item is saved

    Scenario: A failed save keeps the form open
        Given The server fails to save
        When A user saves a new item with the "title" "Cypress unsaved"
        Then The form error "Saving failed on the server" is displayed
        And The form still has the "title" "Cypress unsaved"

    Scenario: A title cannot be removed
        When A user adds a new item
        And A user changes the "title" to ""
        Then The form error "Title is required." is displayed
        And The new item keeps its title

    Scenario: A search without matches
        When A user searches the collection for "cypress-no-such-title"
        Then The message "No books found" is displayed

    Scenario: A book that does not exist
        When A user opens an item that does not exist
        Then The message "Book not found" is displayed
