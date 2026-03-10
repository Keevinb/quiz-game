import { expect, test, vi } from "vitest";
import { GameService } from "@src/service/game.js";
import { GameManager } from "@src/service/gameManager.js";
import { GameModeProvider } from "@src/service/modes/gameModeProvider.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { HttpError } from "@src/router/httpError.js";
import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { QuestionService } from "@src/service/question.js";

// Happy paths
test("GameService startRound calls mode.startRound with correct args", async () => {
    const modeSpy = { startRound: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameManager = new GameManager(createMockBroadcaster());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer();
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameManager.create(game.code, game);

    await gameService.startRound(game.code, game.hostId);

    expect(modeSpy.startRound).toHaveBeenCalledOnce();
    expect(modeSpy.startRound).toHaveBeenCalledWith(game);
});

// // Error paths
test("GameService startRound throws HttpError with status 404 if game doesn't exist", async () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const modeProvider = new GameModeProvider(broadcaster, new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });
    gameManager.create(game.code, game);

    const invalidCode = "1111";

    try {
        await gameService.startRound(invalidCode, game.hostId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
    }
});

test("GameService startRound throws HttpError with status 403 if playerId != hostId", async () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const modeProvider = new GameModeProvider(broadcaster, new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });
    gameManager.create(game.code, game);

    try {
        await gameService.startRound(game.code, player.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
    }
});
