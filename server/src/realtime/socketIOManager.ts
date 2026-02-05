import { Server } from "socket.io";
import type { ClientEvents, ServerEvents } from "../../../shared/events.js";
import type { Broadcaster } from "./broadcaster.js";

export class SocketIOManager implements Broadcaster {
    private socketToPlayer = new Map<string, string>(); // socketId : playerId
    private playerToSocket = new Map<string, string>(); // playerId : socketId
    private roomPlayers = new Map<string, Set<string>>(); // code : playerIds

    constructor(private io: Server<ClientEvents, ServerEvents>) {
        this.io.on("connection", (socket) => {
            socket.on("register", (code, playerId) => {
                this.joinRoom(code, playerId, socket.id);
            });

            socket.on("disconnect", () => {
                this.handleDisconnect(socket.id);
            });
        });
    }

    joinRoom(code: string, playerId: string, socketId: string): void {
        this.socketToPlayer.set(socketId, playerId);
        this.playerToSocket.set(playerId, socketId);
        this.io.sockets.sockets.get(socketId)?.join(code);

        if (!this.roomPlayers.has(code)) {
            this.roomPlayers.set(code, new Set());
        }
        this.roomPlayers.get(code)?.add(playerId);
    }

    leaveRoom(code: string, playerId: string): void {
        const socketId = this.playerToSocket.get(playerId);
        if (!socketId) return;

        this.io.sockets.sockets.get(socketId)?.leave(code);
        this.socketToPlayer.delete(socketId);
        this.playerToSocket.delete(playerId);
        this.roomPlayers.get(code)?.delete(playerId);
    }

    sendToRoom<K extends keyof ServerEvents>(
        code: string,
        event: K,
        ...args: Parameters<ServerEvents[K]>
    ): void {
        this.io.to(code).emit(event, ...args);
    }

    getPlayerId(socketId: string): string | undefined {
        return this.socketToPlayer.get(socketId);
    }

    cleanUpRoom(code: string): void {
        const playerIds = this.roomPlayers.get(code);
        if (!playerIds) return;

        for (const playerId of playerIds) {
            const socketId = this.playerToSocket.get(playerId);
            if (socketId) {
                this.socketToPlayer.delete(socketId);
                this.playerToSocket.delete(playerId);
            }
        }
        this.roomPlayers.delete(code);
    }

    private handleDisconnect(socketId: string): void {
        const playerId = this.socketToPlayer.get(socketId);
        if (!playerId) return;

        this.socketToPlayer.delete(socketId);
        this.playerToSocket.delete(playerId);

        for (const [code, players] of this.roomPlayers) {
            if (players.has(playerId)) {
                players.delete(playerId);
                this.sendToRoom(code, "player-left", playerId);
                break;
            }
        }
    }
}
