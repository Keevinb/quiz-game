import { Broadcaster } from "../../src/realtime/broadcaster";

export function createMockBroadcaster(overrides: Partial<Broadcaster> = {}): Broadcaster {
    return {
        joinRoom: () => {},
        leaveRoom: () => {},
        cleanUpRoom: () => {},
        sendToRoom: () => {},
        getPlayerId: () => undefined,
        ...overrides,
    };
}
