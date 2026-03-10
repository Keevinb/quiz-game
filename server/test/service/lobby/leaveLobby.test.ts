import { HttpError } from "@src/router/httpError.js";
import { GameManager } from "@src/service/gameManager.js";
import { LobbyService } from "@src/service/lobby.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { afterEach } from "node:test";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("LobbyService leaveLobby", () => {
    let gameManager: GameManager;
    let lobbyService: LobbyService;
    let sendToRoom: ReturnType<typeof vi.fn>;
    let leaveRoom: ReturnType<typeof vi.fn>;
    let cleanUpRoom: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        vi.useFakeTimers();
        sendToRoom = vi.fn();
        leaveRoom = vi.fn();
        cleanUpRoom = vi.fn();

        const broadcaster = createMockBroadcaster({ sendToRoom, leaveRoom, cleanUpRoom });
        gameManager = new GameManager(broadcaster);
        lobbyService = new LobbyService(broadcaster, gameManager);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    // Happy paths
    it("removes player from game and broadcasts player-left", () => {
        const player = createPlayer();
        const game = createQuizGame({ players: new Map([[player.id, player]]) });

        gameManager.create(game.code, game);

        lobbyService.leaveLobby(game.code, player.id);

        expect(game.players.has(player.id)).toBe(false);
        expect(leaveRoom).toHaveBeenCalledExactlyOnceWith(game.code, player.id);
        expect(sendToRoom).toHaveBeenCalledExactlyOnceWith(game.code, "player-left", player.id);
    });

    it("assigns new host when host leaves and there are other players left", () => {
        const hostPlayer = createPlayer();
        const otherPlayer = createPlayer();
        const game = createQuizGame({
            players: new Map([
                [hostPlayer.id, hostPlayer],
                [otherPlayer.id, otherPlayer],
            ]),
            hostId: hostPlayer.id,
        });

        gameManager.create(game.code, game);

        lobbyService.leaveLobby(game.code, hostPlayer.id);

        expect(game.hostId).toBe(otherPlayer.id);
        expect(sendToRoom).toHaveBeenCalledWith(game.code, "new-host", otherPlayer.id);
    });

    it("deletes game and cleans up room when last player leaves", () => {
        const player = createPlayer();
        const game = createQuizGame({ players: new Map([[player.id, player]]), hostId: player.id });

        gameManager.create(game.code, game);

        lobbyService.leaveLobby(game.code, player.id);

        expect(gameManager.has(game.code)).toBe(false);
    });

    it("assigns new host when presenter-host leaves", () => {
        const player = createPlayer();
        const game = createQuizGame({ players: new Map([[player.id, player]]) });

        gameManager.create(game.code, game);

        lobbyService.leaveLobby(game.code, game.hostId);

        expect(gameManager.has(game.code)).toBe(true);
        expect(game.hostId).toBe(player.id);
        expect(sendToRoom).toHaveBeenCalledWith(game.code, "new-host", player.id);
    });

    // Error paths
    it("throws HttpError if game doesnt exist", () => {
        const player = createPlayer();
        const game = createQuizGame({ players: new Map([[player.id, player]]) });

        gameManager.create(game.code, game);

        expect(() => lobbyService.leaveLobby("invalidCode", player.id)).toThrow(HttpError);
    });

    it("throws HttpError if player is not in game or host", () => {
        const player = createPlayer();
        const game = createQuizGame({ players: new Map([[player.id, player]]) });

        gameManager.create(game.code, game);

        expect(() => lobbyService.leaveLobby(game.code, "invalidId")).toThrow(HttpError);
    });
});
