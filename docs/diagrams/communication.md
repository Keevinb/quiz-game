### Communication Overview

```mermaid
flowchart LR
    Client <-->|HTTP| Server
    Server -->|Socket.IO broadcasts| Client
    Server <-->|Sequelize ORM| Database
```
