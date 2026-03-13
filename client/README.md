## Client

Vue 3 frontend with PrimeVue components and Tailwind CSS.

### Setup

```bash
npm install
```

### Environment

Create a `.env` file in the client/ directory containing:

```
VITE_SERVER_URL="http://localhost:8080/"
```

For production create a `.env.production` in client/ directory:

```
VITE_SERVER_URL=""
```

The production URL is empty because the frontend is served from the backend server.

### Scripts

```bash
npm run dev     # start with hot reload
npm run build   # type-check and build
npm run test    # run unit tests
npm run lint    # fix lint errors
```

### Before committing

```bash
npm run lint    # fix lint errors
npm run build   # fix build errors
npm run test    # ensure you didn't break tests
```
