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
test("LobbyService hostPresenter removes host from game.players and broadcasts player-left", () => {
    const host = createPlayer();
    const game = createQuizGame({
        players: new Map([[host.id, host]]),
        hostId: host.id,
    });
    const broadcastSpy = vi.spyOn(lobbyService["broadcaster"], "sendToRoom");

    gameManager.create(game.code, game);

    lobbyService.hostPresenter(game.code, host.id);

    expect(game.players.has(host.id)).toBeFalsy();

    expect(broadcastSpy).toHaveBeenCalledExactlyOnceWith(game.code, "player-left", host.id);
});

// Error Paths
test("LobbyService hostPresenter throws HttpError  with status 404 if game code doesn't exist", () => {
    const host = createPlayer();
    const game = createQuizGame({
        players: new Map([[host.id, host]]),
        hostId: host.id,
    });

    gameManager.create(game.code, game);
    const invalidCode = "1111";
    try {
        lobbyService.hostPresenter(invalidCode, host.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
        expect((error as HttpError).message).toBeDefined();
    }
});

test("LobbyService hostPresenter throws HttpError with status 400 if phase isn't lobby", () => {
    const host = createPlayer();
    const game = createQuizGame({
        players: new Map([[host.id, host]]),
        hostId: host.id,
        phase: GamePhase.Playing,
    });

    gameManager.create(game.code, game);

    try {
        lobbyService.hostPresenter(game.code, host.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
        expect((error as HttpError).message).toBeDefined();
    }

    game.phase = GamePhase.RoundResult;

    try {
        lobbyService.hostPresenter(game.code, host.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
        expect((error as HttpError).message).toBeDefined();
    }

    game.phase = GamePhase.Finished;
    try {
        lobbyService.hostPresenter(game.code, host.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
        expect((error as HttpError).message).toBeDefined();
    }
});

test("LobbyService hostPresenter throws HttpError with status 403 if caller hostId != game.hostId", () => {
    const notHost = createPlayer();
    const game = createQuizGame({
        players: new Map([[notHost.id, notHost]]),
    });

    gameManager.create(game.code, game);

    try {
        lobbyService.hostPresenter(game.code, notHost.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
        expect((error as HttpError).message).toBeDefined();
    }
});
