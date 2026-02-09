## Server

### Setup

```bash
npm install
```

### Scripts

```bash
npm run dev         # start with hot reload
npm run build
npm run test
npm run lint        # check for lint errors
npm run lint:fix    # fix lint errors
npm run format      # format code
```

### Before committing

```bash
npm run lint:fix    # fix remaining lint errors
npm run build       # fix build errors
```

### Editor

Recommend VS Code with extensions in ../.vscode/extensions

# Server architecture

## Game

### Overview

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

    GameRouter --> LobbyService
    GameRouter --> GameService

    LobbyService --> GameManager
    GameService --> GameManager

    GameManager --> Game : stores
```

### Game Mode Strategy pattern

```mermaid
classDiagram
    class GameService {
        Uses modes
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

    class IntervalGameMode {
        Interval logic
    }

    class Game {
        <<interface>>
    }

    class QuizModeState {
        <<interface>>
    }

    class IntervalModeState {
        <<interface>>
    }

    GameService --> GameModeProvider
    GameModeProvider --> QuizGameMode
    GameModeProvider --> IntervalGameMode

    QuizGameMode ..|> GameModeStrategy
    IntervalGameMode ..|> GameModeStrategy

    QuizGameMode --> Game : operates on
    IntervalGameMode --> Game : operates on

    Game --> QuizModeState
    Game --> IntervalModeState
```

### Broadcasting

```mermaid
classDiagram
    class LobbyService {
        player-joined
        settings-updated
    }

    class GameService {
        game-finished
    }

    class QuizGameMode {
        round-started
        round-ended
    }

    class IntervalGameMode {
        round-started
        round-ended
    }

    class Broadcaster {
        <<interface>>
    }

    class SocketIOManager {
        Socket.IO implementation
        Sends WebSocket events
    }

    %% uses
    LobbyService --> Broadcaster
    GameService --> Broadcaster
    QuizGameMode --> Broadcaster
    IntervalGameMode --> Broadcaster

    %% implements
    Broadcaster <|.. SocketIOManager : implements
```

## Error handling

```mermaid
flowchart TD
    Client[Client Request]

    Client --> Router[Router + asyncHandler]

    Router --> Service[Service]

    Service --> Validate{Valid?}

    Validate -->|No| HttpErr[throw HttpError]
    Validate -->|Yes| Logic[Execute]

    Logic -->|Error| OtherErr[Unexpected error]
    Logic -->|OK| Success[Response]

    HttpErr --> ErrorHandler[ErrorHandler Middleware]
    OtherErr --> ErrorHandler

    ErrorHandler --> Check{HttpError?}

    Check -->|Yes| Known[statusCode + message]
    Check -->|No| Unknown[500]

    Success --> Response[Client Response]
    Known --> Response
    Unknown --> Response
```
