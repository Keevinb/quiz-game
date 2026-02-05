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

// TODO: refactor player to use ID instead of playername -> endpoints/socketmanager maps etc..
export interface Player {
    id: number;
    name: string;
    score: number;
    status: PlayerStatus;
}

export interface GameSettings {
    mode: GameMode;
    roundCount: number;
    roundDurationSeconds: number;
}

export interface ClientGameState {
    code: string;
    phase: GamePhase;
    settings: GameSettings;
    players: Player[];
    currentRoundIndex: number;
    currentQuestion: string | null;
    endsAt: number | null;
    correctAnswer: number | null;
    roundScores: Map<string, number> | null;
}
