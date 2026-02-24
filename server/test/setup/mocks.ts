import type { Broadcaster } from "@src/broadcast/broadcaster.js";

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
