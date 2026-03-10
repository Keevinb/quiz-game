import { expect, test, vi } from "vitest";
import { GameService } from "@src/service/game.js";
import { GameManager } from "@src/service/gameManager.js";
import { GameModeProvider } from "@src/service/modes/gameModeProvider.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { HttpError } from "@src/router/httpError.js";
import { PlayerStatus } from "@shared/game/model.js";
import { QuestionService } from "@src/service/question.js";

// Happy paths
test("GameService startGame correctly starts the game", async () => {
    const modeSpy = { initialize: vi.fn(), startGame: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameManager = new GameManager(createMockBroadcaster());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer();
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameManager.create(game.code, game);

    await gameService.startGame(game.code, game.hostId);

    expect(modeSpy.initialize).toHaveBeenCalledOnce();
    expect(modeSpy.initialize).toHaveBeenCalledWith(game);

    expect(modeSpy.startGame).toHaveBeenCalledAfter(modeSpy.initialize);
    expect(modeSpy.startGame).toHaveBeenCalledOnce();
    expect(modeSpy.startGame).toHaveBeenCalledWith(game);
});

// // Error paths
test("GameService startGame throws HttpError with status 404 if game doesn't exist", async () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const modeProvider = new GameModeProvider(broadcaster, new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        players: new Map([[player.id, player]]),
    });
    gameManager.create(game.code, game);

    const invalidCode = "1111";

    try {
        await gameService.startGame(invalidCode, game.hostId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
    }
});

test("GameService startGame throws HttpError with status 403 if playerId != hostId", async () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const modeProvider = new GameModeProvider(broadcaster, new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        players: new Map([[player.id, player]]),
    });
    gameManager.create(game.code, game);

    try {
        await gameService.startGame(game.code, player.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
    }
});
