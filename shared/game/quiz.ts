import type { GameMode, GamePhase, GameSettings, Player } from "./model.js";

interface QuizStateBase {
    mode: GameMode.Quiz;
    code: string;
    settings: GameSettings;
    players: Player[];
    currentRoundIndex: number;
}

export interface QuizLobby extends QuizStateBase {
    phase: GamePhase.Lobby;
}

export interface QuizPlaying extends QuizStateBase {
    phase: GamePhase.Playing;
    currentQuestion: string;
    endsAt: number;
}

export interface QuizResults extends QuizStateBase {
    phase: GamePhase.RoundResult;
    currentQuestion: string;
    correctAnswer: number;
    roundScores: Record<string, number>;
    roundAnswers: Record<string, number>;
}

export interface QuizFinished extends QuizStateBase {
    phase: GamePhase.Finished;
    finalScores: Record<string, number>;
}

export type QuizState = QuizLobby | QuizPlaying | QuizResults | QuizFinished;
