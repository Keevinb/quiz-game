import type { QuizState } from "./quiz.js";

/**
 * Supported game modes for the application.
 *
 * @remarks
 * Currently only quiz mode is implemented, but this enum is designed
 * to support additional modes in the future.
 */
export enum GameMode {
    Quiz = "quiz",
}

/**
 * High-level lifecycle of a game session from the client's perspective.
 */
export enum GamePhase {
    Lobby = "lobby",
    Playing = "playing",
    RoundResult = "round-result",
    Finished = "finished",
}

/**
 * Current participation status of a player within a game.
 */
export enum PlayerStatus {
    Lobby = "lobby",
    Playing = "playing",
}

/**
 * Public player representation shared between client and server.
 */
export interface Player {
    id: string;
    name: string;
    score: number;
    status: PlayerStatus;
}

/**
 * Configurable parameters that control how a game runs.
 */
export interface GameSettings {
    roundCount: number;
    roundDurationSeconds: number;
}

/**
 * Shape of the game state that is safe and relevant for clients.
 */
export type ClientGameState = QuizState;
