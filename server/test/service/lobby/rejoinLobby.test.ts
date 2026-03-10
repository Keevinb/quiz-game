import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { GameManager } from "@src/service/gameManager.js";
import { LobbyService } from "@src/service/lobby.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("LobbyService rejoinLobby", () => {
    let gameManager: GameManager;
    let lobbyService: LobbyService;

    beforeEach(() => {
        vi.useFakeTimers();
        const broadcaster = createMockBroadcaster();
        gameManager = new GameManager(broadcaster);
        lobbyService = new LobbyService(broadcaster, gameManager);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    // Happy paths
    it("returns correct state for player", () => {
        const player = createPlayer();
        const game = createQuizGame({ players: new Map([[player.id, player]]) });

        gameManager.create(game.code, game);

        const states = lobbyService.rejoinLobby(game.code, player.id);

        expect(states.isHost).toBe(false);
        expect(states.isHostPlayer).toBe(false);
        expect(states.clientState).toBeDefined();
    });

    it("returns isHost true for host only (presenter)", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
        });

        gameManager.create(game.code, game);

        const states = lobbyService.rejoinLobby(game.code, game.hostId);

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

        const states = lobbyService.rejoinLobby(game.code, player.id);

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

        expect(() => lobbyService.rejoinLobby("invalid", player.id)).toThrow(HttpError);
    });

    it("throws HttpError if player is not in game or host", () => {
        const player = createPlayer({ status: PlayerStatus.Lobby });
        const game = createQuizGame({
            phase: GamePhase.Playing,
            players: new Map([[player.id, player]]),
        });

        gameManager.create(game.code, game);

        expect(() => lobbyService.rejoinLobby(game.code, "invalidId")).toThrow(HttpError);
    });
});
