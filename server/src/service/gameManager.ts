import type { Broadcaster } from "@src/broadcast/broadcaster.js";
import type { Game } from "@src/model/game.js";

/**
 * In-memory registry for active games with periodic cleanup of stale entries.
 */
export class GameManager {
    private games: Map<string, Game> = new Map();

    /**
     * Creates a new game manager.
     *
     * @param msStale - Stale threshold (ms).
     */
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

    /** Retrieves a game by its lobby code. */
    get(code: string): Game | undefined {
        return this.games.get(code);
    }

    /** Registers a new game under the given lobby code. */
    create(code: string, game: Game) {
        this.games.set(code, game);
    }

    /** Deletes a game for the given lobby code, if it exists. */
    delete(code: string): void {
        this.games.delete(code);
    }

    /** Checks whether a game exists for the given lobby code. */
    has(code: string): boolean {
        return this.games.has(code);
    }

    /**
     * Returns all currently registered games.
     */
    getAllGames(): Game[] {
        return Array.from(this.games.values());
    }

    /**
     * Returns the number of currently registered games.
     */
    getGameCount(): number {
        return this.games.size;
    }
}
