import { expect, test, vi } from "vitest";
import { GameManager } from "@src/service/gameManager.js";
import { GameMode } from "@shared/game/model.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { createQuizGame, createSettings } from "@test/setup/factories.js";
import { HttpError } from "@src/router/httpError.js";
import { LobbyService } from "@src/service/lobby.js";
import { MAX_ROUNDS } from "@shared/constants.js";

// Happy paths
test("updateSettings correctly updates settings and broadcast settings-updated event", () => {
    const sendToRoom = vi.fn();
    const broadcaster = createMockBroadcaster({ sendToRoom });
    const gameManager = new GameManager(broadcaster);
    const lobbyService = new LobbyService(broadcaster, gameManager);

    const game = createQuizGame();
    gameManager.create(game.code, game);

    const newSettings = createSettings({ roundCount: 21, roundDurationSeconds: 45 });
    const newMode: GameMode = GameMode.Quiz;

    lobbyService.updateSettings(game.code, game.hostId, newMode, newSettings);
    const updatedGame = gameManager.get(game.code);

    // verify game settings correctly updated
    expect(updatedGame).toBeDefined();
    expect(updatedGame!.modeState.mode).toBe(GameMode.Quiz);
    expect(updatedGame!.settings).toEqual(newSettings);

    // verify broadcast
    expect(sendToRoom).toHaveBeenCalledOnce();
    expect(sendToRoom).toHaveBeenCalledWith(game.code, "settings-updated", newMode, newSettings);
});

// Error paths
test("updateSettings returns HttpError with statusCode 404 if game doesn't exist", () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const lobbyService = new LobbyService(broadcaster, gameManager);

    const game = createQuizGame();
    gameManager.create(game.code, game);
    const invalidCode = "1111";

    try {
        lobbyService.updateSettings(invalidCode, game.hostId, game.modeState.mode, game.settings);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
    }
});

test("updateSettings returns HttpError with statusCode 403 if hostId doesn't match", () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const lobbyService = new LobbyService(broadcaster, gameManager);

    const game = createQuizGame();
    gameManager.create(game.code, game);
    const invalidHostId = "1111";

    try {
        lobbyService.updateSettings(game.code, invalidHostId, game.modeState.mode, game.settings);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
    }
});

test("updateSettings returns HttpError with statusCode 400 if settings are invalid", () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const lobbyService = new LobbyService(broadcaster, gameManager);

    const game = createQuizGame();
    gameManager.create(game.code, game);
    const invalidSettings = createSettings({ roundCount: MAX_ROUNDS + 1 });

    try {
        lobbyService.updateSettings(game.code, game.hostId, game.modeState.mode, invalidSettings);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }
});
