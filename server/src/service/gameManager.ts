import type { Broadcaster } from "@src/broadcast/broadcaster.js";
import type { Game } from "@src/model/game.js";

export class GameManager {
    private games: Map<string, Game> = new Map();

    constructor(
        private broadcaster: Broadcaster,
        private msStale: number = 30 * 60 * 1000, // 30 min
    ) {
        setInterval(
            () => {
                this.cleanupStaleGames();
            },
            10 * 60 * 1000, // 10 min
        );
    }

    private cleanupStaleGames(): void {
        const now = Date.now();

        for (const [code, game] of this.games) {
            if (now - game.lastActivity > this.msStale) {
                this.broadcaster.cleanUpRoom(code);
                this.games.delete(code);
            }
        }
    }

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
