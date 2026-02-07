import type { GameState } from "../model/game.js";

export class GameManager {
    private games: Map<string, GameState> = new Map();

    get(code: string): GameState | undefined {
        return this.games.get(code);
    }

    create(code: string, state: GameState) {
        this.games.set(code, state);
    }

    delete(code: string): void {
        this.games.delete(code);
    }

    has(code: string): boolean {
        return this.games.has(code);
    }

    getAllGames(): GameState[] {
        return Array.from(this.games.values());
    }

    getGameCount(): number {
        return this.games.size;
    }
}
