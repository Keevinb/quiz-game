import type { GameSettings, Player } from "../server/src/model/game.js"

export interface ClientEvents {
    "answer-submitted": { answer: number };
    "next-round": {};
}

export interface ServerEvents {
    "player-joined": { player: Player };
    "player-left": { playerName: string };
    "settings-updated": { settings: GameSettings }; // if we want everyone in the lobby to get real time updates for the current settings
    "round-started": { questionText: string; endsAt: number };
    "round-ended": { correctAnswer: number; scores: Record<string, number> };
    "game-finished": { finalScores: Record<string, number> };
}