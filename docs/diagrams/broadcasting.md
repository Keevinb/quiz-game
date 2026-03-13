### Broadcasting

```mermaid
classDiagram
    class LobbyService {
        player-joined
        player-left
        settings-updated
        new-host
    }

    class QuizGameMode {
        game-started
        game-finished
        round-started
        round-ended
        player-answered
        player-status
    }

    class Broadcaster {
        <<interface>>
    }

    class SocketIOManager {
        Socket.IO implementation
    }

    LobbyService --> Broadcaster
    QuizGameMode --> Broadcaster

    Broadcaster <|.. SocketIOManager : implements
```
