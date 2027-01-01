# CopelandOS UI tests

Cypress and Cucumber checks for login, books, games, and the cookbook. Features are in `cypress/e2e/features`, steps in `cypress/e2e/step_definitions`, and page objects in `cypress/pages`.

## Set up

1. `npm install`
2. `npm run create-user`

The second command asks for the owner's login, creates a member account named `cypress` with a random password, and saves its login to `cypress.env.json`, which Git ignores. Run it once for each `ENV`; the account gets the same login everywhere. Running it again resets the account's password. `CYPRESS_USERNAME` and `CYPRESS_PASSWORD` work in place of the file.

## Run

- `npm test` runs everything in the terminal and writes `cypress/reports/html/index.html`.
- `npm run open` opens the Cypress app.
- `npm test -- --spec cypress/e2e/features/books.feature` runs one feature.

`ENV` picks the host (`local` by default, or `test`).

| ENV | UI | API |
| --- | --- | --- |
| local | http://localhost:3000 | http://localhost:8080 |
| test | https://test.copelandos.app | same |

```powershell
$env:ENV = "test"; npm test
```

For `local`, serve a production build of CopelandOS-ui (`npm run build`, then `npm start`). Chrome sometimes hangs on page loads from `npm run dev`; if you need the dev server, use `npm test -- --browser electron`.

Test data is in `cypress/fixtures`: `fields` is typed into the form, and `shown` must appear on the saved item's page.

Tests create private records named `Cypress ...` and delete them through the API afterwards.

## CI

`.github/workflows/ui-tests.yml` builds CopelandOS and CopelandOS-ui, starts them with an empty database, creates the test user, and runs the suite. It uses no secrets and never touches the test site.

Pull requests in CopelandOS and CopelandOS-ui run it from this repo's `main`, and must pass before they can merge. So when an app change breaks a check on purpose, update the check here first. The repo being changed is tested as the pull request would leave it; the other app repo comes from the branch the pull request goes to.

The report is in the run's `cypress-reports` artifact.
