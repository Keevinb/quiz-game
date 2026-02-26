import type { Game } from "@src/model/game.js";

export class GameManager {
    private games: Map<string, Game> = new Map();

    get(code: string): Game | undefined {
        return this.games.get(code);
    }

    create(code: string, game: Game) {
        this.games.set(code, game);
    }

    delete(code: string): void {
        this.games.delete(code);
    }

    has(code: string): boolean {
        return this.games.has(code);
    }

    getAllGames(): Game[] {
        return Array.from(this.games.values());
    }

    getGameCount(): number {
        return this.games.size;
    }
}
