### Admin Overview

```mermaid
classDiagram
    class AdminRouter {
        <<router>>
        HTTP endpoints
    }

    class AdminService {
        Authentication
    }

    class QuestionService {
        Question CRUD
    }

    class Database {
        <<PostgreSQL>>
    }

    AdminRouter --> AdminService
    AdminRouter --> QuestionService

    AdminService --> Database
    QuestionService --> Database
```
