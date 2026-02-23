import { expect, test } from "vitest";
import { GameService } from "../../../src/service/game";
import { GameManager } from "../../../src/service/gameManager";
import { GameModeProvider } from "../../../src/service/gameModeProvider";
import { GameMode, GamePhase, PlayerStatus } from "../../../../shared/game/model";
import { createMockBroadcaster } from "../../setup/mocks";
import { createPlayer, createQuizGame } from "../../setup/factories";
import { HttpError } from "../../../src/router/httpError";
import { QuestionService } from "../../../src/service/question";

// Happy paths
test("getClientState returns QuizPlaying state for active quiz game", () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster(), new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({
        status: PlayerStatus.Playing,
    });
    const game = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });

    gameManager.create(game.code, game);
    const clientState = gameService.getClientState(game.code, game.hostId);

    expect(clientState).toBeDefined();
    expect(clientState.mode).toBe(GameMode.Quiz);
    expect(clientState.phase).toBe(GamePhase.Playing);
    expect(clientState.players.some((p) => p === player));
});

// Error paths
test("getClientState returns HttpError with status 404 when game doesn't exist", () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster(), new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const game = createQuizGame();
    const invalidCode = "1111";

    gameManager.create(game.code, game);
    try {
        gameService.getClientState(invalidCode, game.hostId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(404);
    }
});

test("getClientState returns HttpError with status 403 when playerId/hostId is invalid", () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster(), new QuestionService());
    const gameService = new GameService(gameManager, modeProvider);

    const game = createQuizGame();
    const invalidId = "1111";

    gameManager.create(game.code, game);
    try {
        gameService.getClientState(game.code, invalidId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
    }
});
