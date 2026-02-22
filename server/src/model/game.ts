import type { GameMode, GamePhase, GameSettings, Player } from "../../../shared/game/model.js";
import type { Question } from "../../../shared/question.js";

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

export interface IntervalModeState {
    mode: GameMode.Interval;
    rounds: Round[];

    // playerId : all correct answers to render "timeline" and to calculate if guess is correct
    answerTimelines: Map<string, number[]>;
}

export interface Game {
    code: string;
    phase: GamePhase;
    settings: GameSettings;
    players: Map<string, Player>;
    currentRoundIndex: number;
    hostId: string;
    modeState: QuizModeState | IntervalModeState;
    roundTimer?: ReturnType<typeof setTimeout>;
}
