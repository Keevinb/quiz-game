import type { Question } from "./question.js";

export enum GameMode {
    Quiz = "quiz",
    Interval = "interval"
}

export enum GamePhase {
    Lobby = "lobby",
    Playing = "playing",
    RoundResult = "round-result",
    Finished = "finished"
}

export interface Player {
    name: string;
    score: number;
    // idk if we need a websocket per player but i don't see why we need it atm
}

export interface GameSettings {
    mode: GameMode,
    roundCount: number,
    roundDurationSeconds: number;
}

export interface Round {
    question: Question;
    answers: Map<string, number>; // player name : player answer
    endsAt: number; // unix timestamp
}

export interface Host {
    name: string;
    isPlayer: boolean;
}

export interface GameState {
    code: string;
    phase: GamePhase;
    settings: GameSettings;
    host: Host;
    players: Map<string, Player>;
    rounds: Round[];
    currentRoundIndex: number;
}

export interface ClientGameState {
    code: string;
    phase: GamePhase;
    settings: GameSettings;
    host: Host;
    players: Player[];
    currentRoundIndex: number;
    currentQuestion: string | null;
    endsAt: number | null;
    correctAnswer: number | null;
}