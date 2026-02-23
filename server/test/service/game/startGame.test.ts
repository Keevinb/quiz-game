import { expect, test, vi } from "vitest";
import { GameService } from "../../../src/service/game";
import { GameManager } from "../../../src/service/gameManager";
import { GameModeProvider } from "../../../src/service/gameModeProvider";
import { createMockBroadcaster } from "../../setup/mocks";
import { createPlayer, createQuizGame } from "../../setup/factories";
import { HttpError } from "../../../src/router/httpError";
import { PlayerStatus } from "../../../../shared/game/model";
import { QuestionService } from "../../../src/service/question";

// Happy paths
test("GameService startGame correctly starts the game", async () => {
    const modeSpy = { initialize: vi.fn(), startGame: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameManager = new GameManager();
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
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster(), new QuestionService());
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
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster(), new QuestionService());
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
