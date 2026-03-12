import type { GameMode, GamePhase, GameSettings, Player } from "@shared/game/model.js";
import type { Question } from "@shared/question.js";

/** Internal representation of a single quiz round. */
export interface Round {
    question: Question;
    answers: Map<string, number>; // playerId : guess
    endsAt: number; // unix timestamp
    scores: Map<string, number>;
}

/** Mode-specific state for quiz games. */
export interface QuizModeState {
    mode: GameMode.Quiz;
    rounds: Round[];
}

/** Internal server representation of a game session. */
export interface Game {
    code: string;
    phase: GamePhase;
    settings: GameSettings;
    players: Map<string, Player>;
    currentRoundIndex: number;
    hostId: string;
    modeState: QuizModeState;
    roundTimer?: ReturnType<typeof setTimeout>;
    lastActivity: number; // unix timestamp
}
