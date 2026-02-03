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

export interface Player {
    name: string;
    score: number;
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
