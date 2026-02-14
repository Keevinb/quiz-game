import type { ServerEvents } from "../../../shared/events.js";

export interface Broadcaster {
    joinRoom(code: string, playerName: string, socketId: string): void;
    leaveRoom(code: string, playerName: string): void;
    cleanUpRoom(code: string): void;

    sendToRoom<K extends keyof ServerEvents>(
        code: string,
        event: K,
        ...args: Parameters<ServerEvents[K]>
    ): void;

    getPlayerId(socketId: string): string | undefined;
}
