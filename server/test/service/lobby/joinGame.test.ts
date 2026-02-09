import { expect, test, vi } from "vitest";
import { GameManager } from "../../../src/service/gameManager";
import { LobbyService } from "../../../src/service/lobby";
import { createMockBroadcaster } from "../../setup/mocks";
import { createPlayer, createQuizGame } from "../../setup/factories";
import { HttpError } from "../../../src/router/httpError";
import { MAX_PLAYERS } from "../../../../shared/constants";
import { Player } from "../../../../shared/game/model";

// Happy Paths
test("joinGame successfully adds player to game and broadcast player-joined event", () => {
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

    const broadcastSpy = vi.spyOn(lobbyService["broadcaster"], "sendToRoom");

    const game = createQuizGame();
    gameManager.create(game.code, game);
    const playerName = "Fred";

    const { playerId } = lobbyService.joinGame(game.code, playerName);

    const updatedGame = gameManager.get(game.code);

    expect(updatedGame).toBeDefined();
    expect(updatedGame?.players.has(playerId)).toBeTruthy();
    expect(updatedGame?.players.get(playerId)!.name).toBe(playerName);

    const player = updatedGame?.players.get(playerId);
    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(game.code, "player-joined", player);
});

// Error Paths
test("joinGame throws HttpError with status 404 if game doesn't exist", () => {
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

    try {
        lobbyService.joinGame("1111", "Jesper");
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
    }
});

test("joinGame throws HttpError with status 409 if game is full", () => {
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

    const players: Map<string, Player> = new Map();
    for (let i = 0; i < MAX_PLAYERS; i++) {
        const player = createPlayer();
        players.set(player.id, player);
    }
    const game = createQuizGame({ players });
    gameManager.create(game.code, game);

    try {
        lobbyService.joinGame(game.code, "Carl");
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(409);
    }
});

test("joinGame throws HttpError with status 409 if game is full", () => {
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

    const sameName = "Kevin";
    const player = createPlayer({ name: sameName });
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameManager.create(game.code, game);

    try {
        lobbyService.joinGame(game.code, sameName);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(409);
    }
});
