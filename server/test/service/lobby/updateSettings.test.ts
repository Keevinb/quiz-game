import { expect, test, vi } from "vitest";
import { GameManager } from "../../../src/service/gameManager";
import { GameMode } from "../../../../shared/game/model";
import { createMockBroadcaster } from "../../setup/mocks";
import { createQuizGame, createSettings } from "../../setup/factories";
import { HttpError } from "../../../src/router/httpError";
import { LobbyService } from "../../../src/service/lobby";
import { MAX_ROUNDS } from "../../../../shared/constants";

// Happy paths
test("updateSettings correctly updates settings and broadcast settings-updated event", () => {
    const gameManager = new GameManager();
    const sendToRoom = vi.fn();
    const lobbyService = new LobbyService(createMockBroadcaster({ sendToRoom }), gameManager);

    const game = createQuizGame();
    gameManager.create(game.code, game);

    const newSettings = createSettings({ roundCount: 21, roundDurationSeconds: 45 });
    const newMode: GameMode = GameMode.Interval;

    lobbyService.updateSettings(game.code, game.hostId, newMode, newSettings);
    const updatedGame = gameManager.get(game.code);

    // verify game settings correctly updated
    expect(updatedGame).toBeDefined();
    expect(updatedGame!.modeState.mode).toBe(GameMode.Interval);
    expect(updatedGame!.settings).toEqual(newSettings);

    // verify broadcast
    expect(sendToRoom).toHaveBeenCalledOnce();
    expect(sendToRoom).toHaveBeenCalledWith(game.code, "settings-updated", newMode, newSettings);
});

// Error paths
test("updateSettings returns HttpError with statusCode 404 if game doesn't exist", () => {
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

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
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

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
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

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
