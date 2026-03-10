import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { GameService } from "@src/service/game.js";
import { GameManager } from "@src/service/gameManager.js";
import type { GameModeProvider } from "@src/service/modes/gameModeProvider.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("GameService rejoinGame", () => {
    let gameManager: GameManager;
    let gameService: GameService;

    beforeEach(() => {
        vi.useFakeTimers();
        gameManager = new GameManager(createMockBroadcaster());
        const modeProvider = {
            getMode: vi.fn(),
        } as unknown as GameModeProvider;
        gameService = new GameService(gameManager, modeProvider);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    // Happy paths
    it("returns correct state for a player who has answered", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
        });
        game.modeState.rounds[0]!.answers.set(player.id, 50);

        gameManager.create(game.code, game);

        const states = gameService.rejoinGame(game.code, player.id);

        expect(states.isHost).toBe(false);
        expect(states.isHostPlayer).toBe(false);
        expect(states.hasAnswered).toBe(true);
        expect(states.answeredPlayers).toContain(player.id);
        expect(states.clientState).toBeDefined();
    });

    it("returns correct state for a player who hasn't answered", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
        });

        gameManager.create(game.code, game);

        const states = gameService.rejoinGame(game.code, player.id);

        expect(states.isHost).toBe(false);
        expect(states.isHostPlayer).toBe(false);
        expect(states.hasAnswered).toBe(false);
        expect(states.answeredPlayers).toEqual([]);
        expect(states.clientState).toBeDefined();
    });

    it("returns isHost true for host only (presenter)", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
        });

        gameManager.create(game.code, game);

        const states = gameService.rejoinGame(game.code, game.hostId);

        expect(states.isHost).toBe(true);
        expect(states.isHostPlayer).toBe(false);
    });

    it("returns isHost and isHostPlayer true when host is player too", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
            hostId: player.id,
        });

        gameManager.create(game.code, game);

        const states = gameService.rejoinGame(game.code, player.id);

        expect(states.isHost).toBe(true);
        expect(states.isHostPlayer).toBe(true);
    });

    // Error Paths
    it("throws HttpError if game doesn't exist", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
        });

        gameManager.create(game.code, game);

        expect(() => gameService.rejoinGame("invalid", player.id)).toThrow(HttpError);
    });

    it("throws HttpError if player is not in game or host", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
        });

        gameManager.create(game.code, game);

        expect(() => gameService.rejoinGame(game.code, "invalidId")).toThrow(HttpError);
    });
});
