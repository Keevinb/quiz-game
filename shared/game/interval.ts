import type { GameMode, GamePhase, GameSettings, Player } from "./model.js";

interface IntervalStateBase {
    mode: GameMode.Interval;
    code: string;
    settings: GameSettings;
    players: Player[];
    currentRoundIndex: number;
}

export interface IntervalLobby extends IntervalStateBase {
    phase: GamePhase.Lobby;
}

export interface IntervalPlaying extends IntervalStateBase {
    phase: GamePhase.Playing;
    answerTimeLines: Map<string, number[]>;
    currentQuestion: string;
    endsAt: number;
}

export interface IntervalResults extends IntervalStateBase {
    phase: GamePhase.RoundResult;
    answerTimeLines: Map<string, number[]>;
    correctAnswer: number;
    roundScores: Map<string, number>; // playerId : score for round
}

export interface IntervalFinished extends IntervalStateBase {
    phase: GamePhase.Finished;
    answerTimeLines: Map<string, number[]>;
    finalScores: Map<string, number>;
}

export type IntervalState = IntervalLobby | IntervalPlaying | IntervalResults | IntervalFinished;
