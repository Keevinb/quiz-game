import { Server } from "socket.io";
import type { RealtimeManager } from "./realtimeManager.js";
import type { ClientEvents, ServerEvents } from "../../../shared/events.js";

interface RoomMappings {
    socketToPlayer: Map<string, string>;
    playerToSocket: Map<string, string>;
}

// TODO: what happens when host goes between player-presenter with maps/playernames

export class SocketIOManager implements RealtimeManager {
    private rooms = new Map<string, RoomMappings>(); // code : room mappings

    constructor(private io: Server) {
        this.io.on("connection", (socket) => {
            socket.on("disconnect", () => {
                this.handleDisconnect(socket.id);
            });
        });
    }

    private getOrCreateRoom(code: string): RoomMappings {
        const existing = this.rooms.get(code);
        if (existing) return existing;

        const room: RoomMappings = {
            socketToPlayer: new Map(),
            playerToSocket: new Map(),
        };
        this.rooms.set(code, room);
        return room;
    }

    joinRoom(code: string, playerName: string, socketID: string): void {
        const room = this.getOrCreateRoom(code);
        room.socketToPlayer.set(socketID, playerName);
        room.playerToSocket.set(playerName, socketID);
        this.io.sockets.sockets.get(socketID)?.join(code);
    }

    leaveRoom(code: string, playerName: string): void {
        const room = this.rooms.get(code);
        if (!room) return;

        const socketID = room.playerToSocket.get(playerName);
        if (!socketID) return;

        this.io.sockets.sockets.get(socketID)?.leave(code);
        room.socketToPlayer.delete(socketID);
        room.playerToSocket.delete(playerName);
    }

    sendToRoom<K extends keyof ServerEvents>(
        code: string,
        event: K,
        payload: ServerEvents[K],
    ): void {
        this.io.to(code).emit(event as string, payload);
    }

    onPlayerEvent<K extends keyof ClientEvents>(
        code: string,
        event: K,
        listener: (playerName: string, payload: ClientEvents[K]) => void,
    ): void {
        this.io
            .in(code)
            .fetchSockets()
            .then((remoteSockets) => {
                for (const remoteSocket of remoteSockets) {
                    const socket = this.io.sockets.sockets.get(remoteSocket.id);
                    if (!socket) continue;

                    socket.on(event as string, (data: ClientEvents[K]) => {
                        const room = this.rooms.get(code);
                        const playerName = room?.socketToPlayer.get(socket.id);

                        if (playerName) {
                            listener(playerName, data);
                        }
                    });
                }
            });
    }
    getPlayerName(socketID: string): string | undefined {
        for (const room of this.rooms.values()) {
            const name = room.socketToPlayer.get(socketID);
            if (name) return name;
        }
        return undefined;
    }

    cleanUpRoom(code: string): void {
        this.rooms.delete(code);
    }

    private handleDisconnect(socketID: string): void {
        for (const [code, room] of this.rooms) {
            const playerName = room.socketToPlayer.get(socketID);
            if (playerName) {
                room.socketToPlayer.delete(socketID);
                room.playerToSocket.delete(playerName);
                this.io.to(code).emit("player-left", { playerName });
                break;
            }
        }
    }
}
