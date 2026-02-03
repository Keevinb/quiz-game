import type { ClientEvents, ServerEvents } from "../../../shared/events.js";

export interface RealtimeManager {
    joinRoom(code: string, playerName: string, connectionId: string): void;
    leaveRoom(code: string, playerName: string): void;
    cleanUpRoom(code: string): void;

    sendToRoom<K extends keyof ServerEvents>(
        code: string,
        event: K,
        payload: ServerEvents[K],
    ): void;

    onPlayerEvent<K extends keyof ClientEvents>(
        code: string,
        event: K,
        listener: (playerName: string, payload: ClientEvents[K]) => void,
    ): void;

    getPlayerName(connectionId: string): string | undefined;
}
