import { GamePhase } from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { GameManager } from "@src/service/gameManager.js";
import { LobbyService } from "@src/service/lobby.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { expect, test, vi } from "vitest";

const gameManager = new GameManager(createMockBroadcaster());
const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

// Happy Paths
test("LobbyService hostPlayer adds host to game.players and broadcasts player-joined", () => {
    const host = createPlayer();
    const game = createQuizGame({
        hostId: host.id,
    });

    const broadcastSpy = vi.spyOn(lobbyService["broadcaster"], "sendToRoom");

    gameManager.create(game.code, game);

    lobbyService.hostPlayer(game.code, host.id, host.name);

    expect(game.players.has(host.id)).toBeTruthy();

    expect(broadcastSpy).toHaveBeenCalledExactlyOnceWith(game.code, "player-joined", host);
});

// Error Paths
test("LobbyService hostPlayer throws HttpError  with status 404 if game code doesn't exist", () => {
    const host = createPlayer();
    const game = createQuizGame({
        hostId: host.id,
    });

    gameManager.create(game.code, game);
    const invalidCode = "1111";

    try {
        lobbyService.hostPlayer(invalidCode, host.id, host.name);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
        expect((error as HttpError).message).toBeDefined();
    }
});

test("LobbyService hostPlayer throws HttpError with status 400 if phase isn't lobby", () => {
    const host = createPlayer();
    const game = createQuizGame({
        hostId: host.id,
        phase: GamePhase.Playing,
    });

    gameManager.create(game.code, game);

    try {
        lobbyService.hostPlayer(game.code, host.id, host.name);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
        expect((error as HttpError).message).toBeDefined();
    }

    game.phase = GamePhase.RoundResult;

    try {
        lobbyService.hostPlayer(game.code, host.id, host.name);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
        expect((error as HttpError).message).toBeDefined();
    }

    game.phase = GamePhase.Finished;
    try {
        lobbyService.hostPlayer(game.code, host.id, host.name);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
        expect((error as HttpError).message).toBeDefined();
    }
});

test("LobbyService hostPlayer throws HttpError with status 403 if caller hostId != game.hostId", () => {
    const notHost = createPlayer();
    const game = createQuizGame();

    gameManager.create(game.code, game);

    try {
        lobbyService.hostPlayer(game.code, notHost.id, notHost.name);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
        expect((error as HttpError).message).toBeDefined();
    }
});
