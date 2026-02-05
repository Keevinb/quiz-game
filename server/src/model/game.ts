import type { GamePhase, GameSettings, Player } from "../../../shared/model/game.js";
import type { Question } from "./question.js";

export interface Round {
    question: Question;
    answers: Map<string, number>; // player name : player answer
    endsAt: number; // unix timestamp
}

// TODO: add hostID
export interface GameState {
    code: string;
    phase: GamePhase;
    settings: GameSettings;
    players: Map<string, Player>;
    rounds: Round[];
    currentRoundIndex: number;
    hostID: number;
}
