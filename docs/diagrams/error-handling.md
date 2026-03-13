### Error handling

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
