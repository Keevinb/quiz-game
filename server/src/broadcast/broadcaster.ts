import type { ServerEvents } from "@shared/events.js";

/**
 * Abstraction for sending real-time events to game rooms.
 */
export interface Broadcaster {
    joinRoom(code: string, playerId: string, socketId: string): void;
    leaveRoom(code: string, playerId: string): void;
    cleanUpRoom(code: string): void;

    sendToRoom<K extends keyof ServerEvents>(
        code: string,
        event: K,
        ...args: Parameters<ServerEvents[K]>
    ): void;
}
