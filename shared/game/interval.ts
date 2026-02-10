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
    answerTimeLines: Record<string, number[]>;
    currentQuestion: string;
    endsAt: number;
}

export interface IntervalResults extends IntervalStateBase {
    phase: GamePhase.RoundResult;
    answerTimeLines: Record<string, number[]>;
    correctAnswer: number;
    roundScores: Record<string, number>; // playerId : score for round
}

export interface IntervalFinished extends IntervalStateBase {
    phase: GamePhase.Finished;
    answerTimeLines: Record<string, number[]>;
    finalScores: Record<string, number>;
}

export type IntervalState = IntervalLobby | IntervalPlaying | IntervalResults | IntervalFinished;
