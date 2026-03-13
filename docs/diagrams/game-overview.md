### Game Overview

```mermaid
classDiagram
    class GameRouter {
        <<router>>
        HTTP endpoints
    }

    class LobbyService {
        Lobby phase
    }

    class GameService {
        Playing phase
    }

    class GameManager {
        Game storage
    }

    class Game {
        <<interface>>
        Game state
    }

    class GameModeProvider {
        Selects mode
    }

    class GameModeStrategy {
        <<interface>>
    }

    class QuizGameMode {
        Quiz logic
    }

    class QuestionService {
        Fetches questions
    }

    class Database {
        <<PostgreSQL>>
    }

    GameRouter --> LobbyService
    GameRouter --> GameService

    LobbyService --> GameManager
    GameService --> GameManager
    GameService --> GameModeProvider

    GameManager --> Game : stores

    GameModeProvider --> QuizGameMode
    QuizGameMode ..|> GameModeStrategy
    QuizGameMode --> Game : operates on
    QuizGameMode --> QuestionService : initialize
    QuestionService --> Database
```
