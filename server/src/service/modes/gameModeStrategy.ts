import type { Game } from "../../model/game.js";

export interface GameModeStrategy {
    initialize(game: Game): Promise<void>;
    startGame(game: Game): void;
    startRound(game: Game): void;
    submitAnswer(game: Game, playerId: string, answer: number): void;
    endRound(game: Game): void;
    playAgain(game: Game, playerId: string): void;
}
