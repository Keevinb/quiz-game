import { expect, test, vi } from "vitest";
import { GameService } from "../../../src/service/game";
import { GameManager } from "../../../src/service/gameManager";
import { GameModeProvider } from "../../../src/service/gameModeProvider";
import { createMockBroadcaster } from "../../setup/mocks";
import { createPlayer, createQuizGame } from "../../setup/factories";
import { HttpError } from "../../../src/router/httpError";
import { QuestionService } from "../../../src/service/question";

// Happy paths
test("submitAnswer calls mode.submitAnswer with correct args", () => {
    const modeSpy = { submitAnswer: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameManager = new GameManager();
    const gameService = new GameService(gameManager, modeProvider);

    const answer = 50;
    const player = createPlayer();
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameManager.create(game.code, game);

    gameService.submitAnswer(game.code, player.id, answer);

    expect(modeSpy.submitAnswer).toHaveBeenCalledOnce();
    expect(modeSpy.submitAnswer).toHaveBeenCalledWith(game, player.id, answer);
});

// // Error paths
test("submitAnswer throws HttpError with status 404 if game doesn't exist", () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster(), new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer();
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameManager.create(game.code, game);

    const invalidCode = "1111";

    try {
        gameService.submitAnswer(invalidCode, player.id, 50);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
    }
});

test("submitAnswer throws HttpError with status 403 if player is not in game.players", () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster(), new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer();
    const game = createQuizGame();
    gameManager.create(game.code, game);

    try {
        gameService.submitAnswer(game.code, player.id, 50);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
    }
});
