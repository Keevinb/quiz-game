import type { GameMode, GamePhase, GameSettings, Player } from "./model.js";

/**
 * Common properties shared by all quiz mode states.
 */
interface QuizStateBase {
    mode: GameMode.Quiz;
    code: string;
    settings: GameSettings;
    players: Player[];
    currentRoundIndex: number;
}

/**
 * Quiz state shown while players are in the lobby and the game has not started.
 */
export interface QuizLobby extends QuizStateBase {
    phase: GamePhase.Lobby;
}

/**
 * Quiz state when a round is currently running and players can answer.
 */
export interface QuizPlaying extends QuizStateBase {
    phase: GamePhase.Playing;
    currentQuestion: string;
    endsAt: number;
}

/**
 * Quiz state after a round has ended and results are being displayed.
 */
export interface QuizResults extends QuizStateBase {
    phase: GamePhase.RoundResult;
    currentQuestion: string;
    correctAnswer: number;
    roundScores: Record<string, number>;
    roundAnswers: Record<string, number>;
}

/**
 * Quiz state when the game has completely finished.
 */
export interface QuizFinished extends QuizStateBase {
    phase: GamePhase.Finished;
}

/**
 * Complete union of all possible quiz mode states.
 */
export type QuizState = QuizLobby | QuizPlaying | QuizResults | QuizFinished;
