import type { Player, GameSettings, GameMode } from "./game/model.js";

export interface ClientEvents {
    register: (code: string, playerId: string) => void;

    // testing
    "join-test": (code: string, playerName: string) => void;
}

export interface ServerEvents {
    "player-joined": (player: Player) => void;
    "player-left": (playerId: string) => void;
    "settings-updated": (mode: GameMode, settings: GameSettings) => void;
    "round-started": (questionText: string, endsAt: number) => void;
    "round-ended": (
        correctAnswer: number,
        scores: Record<string, number>,
        answers: Record<string, number>,
    ) => void;
    "game-finished": (finalScores: Record<string, number>) => void;
    "game-started": (questionText: string, endsAt: number) => void;
    "player-answered": (playerId: string) => void;
}
