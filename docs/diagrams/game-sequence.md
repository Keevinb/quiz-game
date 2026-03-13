### Game Event Sequence

```mermaid
sequenceDiagram
    participant Host
    participant Server
    participant Player

    note over Host, Player: Lobby

    Host->>Server: POST /game/create
    Host->>Server: Socket: register
    Player->>Server: POST /game/join
    Player->>Server: Socket: register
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
        Server-->>Host: round-started
        Server-->>Player: round-started
    end

    note over Host, Player: Finisheds

    Server-->>Host: game-finished
    Server-->>Player: game-finished
```
