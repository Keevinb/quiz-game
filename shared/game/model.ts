import type { IntervalState } from "./interval.js";
import type { QuizState } from "./quiz.js";

export enum GameMode {
    Quiz = "quiz",
    Interval = "interval",
}

export enum GamePhase {
    Lobby = "lobby",
    Playing = "playing",
    RoundResult = "round-result",
    Finished = "finished",
}

export enum PlayerStatus {
    Lobby = "lobby",
    Playing = "playing",
}

export interface Player {
    id: string;
    name: string;
    score: number;
    status: PlayerStatus;
}

export interface GameSettings {
    mode: GameMode;
    roundCount: number;
    roundDurationSeconds: number;
}

export type ClientGameState = QuizState | IntervalState;
