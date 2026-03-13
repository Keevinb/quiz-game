## Server

### Setup

```bash
npm install
```

### Environment

Create a `.env` file in server/ directory:

```
SESSION_SECRET="supersecret"
CLIENT_URL="http://localhost:5173"
DATABASE_URL="postgres://quiz-user:quiz-password@localhost:5432"
PORT="8080"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="password"
```

\*Note: this is used for local development only.

### Database

Start a PostgreSQL container:

```bash
docker run -d --name quiz-db -p 5432:5432 -e POSTGRES_USER=quiz-user -e POSTGRES_PASSWORD=quiz-password postgres:18
```

Seed the database:

```bash
npm run seed
```

### Scripts

```bash
npm run dev         # start with hot reload
npm run build       # type-check and build
npm run test        # run tests
npm run lint        # check for lint errors
npm run seed        # seed the database
```

### Before committing

```bash
npm run lint        # fix lint errors
npm run build       # fix build errors
npm run test        # ensure you didn't break tests
```
