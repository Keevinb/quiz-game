import { io, Socket } from "socket.io-client";
import type { ServerEvents, ClientEvents } from "@shared/events";
import { GameMode, GamePhase } from "@shared/game/model";
import {
    answeredPlayers,
    connected,
    gameState,
    isHost,
    isHostPlayer,
    yourPlayerId,
} from "@/stores/state";
import router from "@/router";

const URL = import.meta.env.VITE_SERVER_URL;

/**
 * Shared Socket.IO client instance used for real-time game updates.
 */
const socket: Socket<ServerEvents, ClientEvents> = io(URL, {
    autoConnect: false,
});

/** Joins the game room for a specific lobby code and player id. */
export async function joinRoom(code: string, playerId: string): Promise<void> {
    if (socket.connected) {
        return new Promise((resolve) => {
            socket.emit("register", code, playerId);
            resolve();
        });
    } else {
        return new Promise((resolve) => {
            socket.on("connect", () => {
                connected.value = true;
                socket.emit("register", code, playerId);
                resolve();
            });
            socket.connect();
        });
    }
}

socket.on("disconnect", () => {
    connected.value = false;
});

socket.on("player-joined", (player) => {
    gameState.value = {
        ...gameState.value,
        players: [...gameState.value.players, player],
    };
});

socket.on("player-left", (playerId) => {
    gameState.value = {
        ...gameState.value,
        players: gameState.value.players.filter((p) => p.id !== playerId),
    };
});

socket.on("settings-updated", (mode, settings) => {
    gameState.value.mode = mode;
    gameState.value.settings = settings;
});

socket.on("game-started", (questionText, endsAt, players) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Playing,
            currentQuestion: questionText,
            endsAt,
            players,
        };
    }
    answeredPlayers.value = new Set();
    router.push(`/game/${gameState.value.code}`);
});

socket.on("round-started", (questionText, endsAt, currentRoundIndex) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Playing,
            currentQuestion: questionText,
            endsAt,
            currentRoundIndex,
        };
    }
    answeredPlayers.value = new Set();
});

socket.on("round-ended", (currentQuestion, correctAnswer, scores, answers, players) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.RoundResult,
            currentQuestion,
            correctAnswer,
            roundScores: scores,
            roundAnswers: answers,
            players,
        };
    }
});

socket.on("game-finished", (players) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Finished,
            players,
        };
    }
});

socket.on("player-answered", (playerId) => {
    answeredPlayers.value = new Set([...answeredPlayers.value, playerId]);
});

socket.on("new-host", (playerId) => {
    if (yourPlayerId.value === playerId) {
        isHost.value = true;
        isHostPlayer.value = true;
    }
});

socket.on("player-status", (playerId, status) => {
    gameState.value = {
        ...gameState.value,
        players: gameState.value.players.map((p) => (p.id === playerId ? { ...p, status } : p)),
    };
});
