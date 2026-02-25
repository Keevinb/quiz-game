import type { Game } from "../../model/game.js";
import type { Broadcaster } from "../../broadcast/broadcaster.js";
import type { GameModeStrategy } from "./gameModeStrategy.js";

// TODO: implement
export class IntervalGameMode implements GameModeStrategy {
    constructor(private broadcaster: Broadcaster) {}

    initialize(game: Game): Promise<void> {
        throw new Error(`Method not implemented. ${game}${this.broadcaster}`);
    }

    startGame(game: Game): void {
        throw new Error(`Method not implemented. ${game}`);
    }

    startRound(game: Game): void {
        throw new Error(`Method not implemented. ${game}`);
    }
    submitAnswer(game: Game, playerId: string, answer: number): void {
        throw new Error(`Method not implemented. ${game}${playerId}${answer}`);
    }
    endRound(game: Game): void {
        throw new Error(`Method not implemented. ${game}`);
    }
    isFinished(game: Game): boolean {
        throw new Error(`Method not implemented. ${game}`);
    }
    endGame(game: Game): void {
        throw new Error(`Method not implemented. ${game}`);
    }
    playAgain(game: Game, playerId: string): void {
        throw new Error(`Method not implemented. ${game}${playerId}`);
    }
}
