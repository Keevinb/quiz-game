import { expect, test } from "vitest";
import { GameService } from "../../../src/service/game";
import { GameManager } from "../../../src/service/gameManager";
import { GameModeProvider } from "../../../src/service/gameModeProvider";
import { createMockBroadcaster } from "../../setup/mocks";
import { createPlayer, createQuizGame } from "../../setup/factories";
import { HttpError } from "../../../src/router/httpError";
import { GameMode, GamePhase } from "../../../../shared/game/model";
import { QuizModeState } from "../../../src/model/game";

// Happy paths
test("startGame correctly starts the game", async () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster());
    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer();
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameManager.create(game.code, game);

    await gameService.startGame(game.code, game.hostId);

    const startedGame = gameManager.get(game.code);
    expect(startedGame).toBeDefined();

    const modeState = startedGame!.modeState as QuizModeState;

    expect(modeState).toBeDefined();
    expect(startedGame!.phase).toBe(GamePhase.Playing);
    expect(modeState.mode).toBe(GameMode.Quiz);
    expect(modeState.rounds.length).toBeGreaterThan(0);
});

// // Error paths
test("startGame throws HttpError with status 404 if game doesn't exist", async () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster());
    const gameService = new GameService(gameManager, modeProvider);
    const game = createQuizGame();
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

test("startGame throws HttpError with status 400 if game isn't in lobby phase when called", async () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster());
    const gameService = new GameService(gameManager, modeProvider);

    const playingGame = createQuizGame({ phase: GamePhase.Playing });
    gameManager.create(playingGame.code, playingGame);

    try {
        await gameService.startGame(playingGame.code, playingGame.hostId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }

    const roundResultGame = createQuizGame({ phase: GamePhase.RoundResult });
    gameManager.create(roundResultGame.code, roundResultGame);

    try {
        await gameService.startGame(roundResultGame.code, roundResultGame.hostId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }

    const finishedGame = createQuizGame({ phase: GamePhase.Finished });
    gameManager.create(finishedGame.code, finishedGame);

    try {
        await gameService.startGame(finishedGame.code, finishedGame.hostId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }
});

test("startGame throws HttpError with status 403 if playerId != hostId", async () => {
    const gameManager = new GameManager();
    const modeProvider = new GameModeProvider(createMockBroadcaster());
    const gameService = new GameService(gameManager, modeProvider);
    const game = createQuizGame();
    gameManager.create(game.code, game);

    const invalidHostId = "abcd";

    try {
        await gameService.startGame(game.code, invalidHostId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
    }
});
