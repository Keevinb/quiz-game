## E2E Tests

End-to-end tests using Cypress.

### Setup

```bash
npm install
```

### Environment

Create a `cypress.env.json` file in the e2e/ directory:

```
{
    "ADMIN_USERNAME": "admin",
    "ADMIN_PASSWORD": "password",
    "API_URL": "http://localhost:8080"
}
```

\*Note: this is used for local development only.

For running against the live server, create a `cypress.env.live.json` with the live credentials provided in the project submission comments on canvas.

### Run tests

```bash
npm run test        # headless against local dev server
npm run test:live   # headless against live server
npm run open        # GUI against local dev server
npm run open:live   # GUI against live server
```

### Prerequisites

The database, backend and frontend need to be running before executing tests against local dev server. See the server and client READMEs for setup instructions.

### Linux dependencies

Before running Cypress on linux ensure you have dependencies installed: https://docs.cypress.io/app/get-started/install-cypress#Linux-Prerequisites
