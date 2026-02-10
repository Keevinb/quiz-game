import { io, Socket } from "socket.io-client";
import type { ServerEvents, ClientEvents } from "@shared/events";
import { GameMode, GamePhase, type ClientGameState } from "@shared/game/model";
import { DEFAULT_ROUNDS, DEFAULT_DURATION } from "@shared/constants";
import { ref } from "vue";
import router from "./router";

export const connected = ref(false);
export const playerId = ref();

export const gameState = ref<ClientGameState>({
    mode: GameMode.Quiz,
    phase: GamePhase.Lobby,
    code: "",
    players: [],
    currentRoundIndex: 0,
    settings: {
        roundCount: DEFAULT_ROUNDS,
        roundDurationSeconds: DEFAULT_DURATION,
    },
});

const URL = import.meta.env.VITE_SERVER_URL;

const socket: Socket<ServerEvents, ClientEvents> = io(URL, {
    autoConnect: false,
});

export async function joinRoom(code: string, playerId: string) {
    socket.connect();
    socket.on("connect", () => {
        connected.value = true;
        socket.emit("register", code, playerId);
    });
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

socket.on("game-started", (questionText, endsAt) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Playing,
            currentQuestion: questionText,
            endsAt,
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
    router.push(`/game/${gameState.value.code}`);
});

socket.on("round-started", (questionText, endsAt) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.Playing,
            currentQuestion: questionText,
            endsAt,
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
});

socket.on("round-ended", (correctAnswer, scores) => {
    if (gameState.value.mode === GameMode.Quiz) {
        gameState.value = {
            ...gameState.value,
            phase: GamePhase.RoundResult,
            correctAnswer,
            roundScores: scores,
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
