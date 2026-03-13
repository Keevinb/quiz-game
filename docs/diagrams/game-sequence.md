### Game Event Sequence

```mermaid
sequenceDiagram
    participant Host
    participant Server
    participant Player

    note over Host, Player: Lobby

    Host->>Server: POST /game/create
    Player->>Server: POST /game/join
    Server-->>Host: player-joined
    Server-->>Player: player-joined
    Host->>Server: POST /game/settings
    Server-->>Host: settings-updated
    Server-->>Player: settings-updated

    note over Host, Player: Game

    Host->>Server: POST /game/start
    Server-->>Host: game-started
    Server-->>Player: game-started

    loop Each round
        Player->>Server: POST /submit-answer
        Server-->>Host: player-answered
        Server-->>Player: player-answered
        Server-->>Host: round-ended
        Server-->>Player: round-ended
        Host->>Server: POST /next-round
        alt More rounds
            Server-->>Host: round-started
            Server-->>Player: round-started
        else No more rounds
            Server-->>Host: game-finished
            Server-->>Player: game-finished
        end
    end
```
