import { io, Socket } from "socket.io-client";
import type { ServerEvents, ClientEvents } from "@shared/events";
import { GameMode, GamePhase } from "@shared/game/model";
import { answeredPlayers, connected, gameState } from "@/stores/state";
import router from "@/router";

const URL = import.meta.env.VITE_SERVER_URL;

const socket: Socket<ServerEvents, ClientEvents> = io(URL, {
    autoConnect: false,
});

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
    } else if (gameState.value.mode === GameMode.Interval) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Playing,
            currentQuestion: questionText,
            endsAt,
            answerTimeLines:
                gameState.value.phase === GamePhase.Lobby ? {} : gameState.value.answerTimeLines,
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
    } else if (gameState.value.mode === GameMode.Interval) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Playing,
            currentQuestion: questionText,
            endsAt,
            answerTimeLines:
                gameState.value.phase === GamePhase.Lobby ? {} : gameState.value.answerTimeLines,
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
    } else if (gameState.value.mode === GameMode.Interval) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.RoundResult,
            correctAnswer,
            roundScores: scores,
            answerTimeLines:
                gameState.value.phase === GamePhase.Lobby ? {} : gameState.value.answerTimeLines,
        };
    }
});

socket.on("game-finished", (finalScores) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Finished,
            finalScores,
        };
    } else if (gameState.value.mode === GameMode.Interval) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Finished,
            finalScores,
            answerTimeLines:
                gameState.value.phase === GamePhase.Lobby ? {} : gameState.value.answerTimeLines,
        };
    }
});

// TODO: add player-answered
socket.on("player-answered", (playerId) => {
    answeredPlayers.value = new Set([...answeredPlayers.value, playerId]);
});
