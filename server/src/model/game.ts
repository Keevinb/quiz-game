import type { GameMode, GamePhase, GameSettings, Player } from "@shared/game/model.js";
import type { Question } from "@shared/question.js";

export interface Round {
    question: Question;
    answers: Map<string, number>; // playerId : guess
    endsAt: number; // unix timestamp
    scores: Map<string, number>;
}

export interface QuizModeState {
    mode: GameMode.Quiz;
    rounds: Round[];
}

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
