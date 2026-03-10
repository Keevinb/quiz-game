import { GameManager } from "@src/service/gameManager.js";
import { createQuizGame } from "@test/setup/factories.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { afterEach } from "node:test";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("GameManager", () => {
    let cleanUpRoom: ReturnType<typeof vi.fn>;
    let gameManager: GameManager;

    beforeEach(() => {
        vi.useFakeTimers();
        cleanUpRoom = vi.fn();
        const broadcaster = createMockBroadcaster({ cleanUpRoom });
        gameManager = new GameManager(broadcaster);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("cleans up stale games in cleanupInterval", () => {
        const game1 = createQuizGame();
        const game2 = createQuizGame();
        gameManager.create(game1.code, game1);
        gameManager.create(game2.code, game2);

        // make both games stale
        game1.lastActivity = Date.now() - 31 * 60 * 1000;
        game2.lastActivity = Date.now() - 33 * 60 * 1000;

        // trigger cleanupInterval, runs every 10min
        vi.advanceTimersByTime(10 * 60 * 1000);

        expect(gameManager.has(game1.code)).toBeFalsy();
        expect(cleanUpRoom).toHaveBeenCalledWith(game1.code);
        expect(gameManager.has(game2.code)).toBeFalsy();
        expect(cleanUpRoom).toHaveBeenCalledWith(game2.code);
    });

    it("does not clean up active games", () => {
        const game = createQuizGame();
        gameManager.create(game.code, game);

        // trigger cleanupInterval
        vi.advanceTimersByTime(10 * 60 * 1000);

        expect(gameManager.has(game.code)).toBeTruthy();
        expect(cleanUpRoom).not.toHaveBeenCalled();
    });
});
