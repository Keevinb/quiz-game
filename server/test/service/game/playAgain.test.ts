import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { GameService } from "@src/service/game.js";
import { GameManager } from "@src/service/gameManager.js";
import { GameModeProvider } from "@src/service/modes/gameModeProvider.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { expect, test, vi } from "vitest";

// Happy Paths
test("GameService playAgain calls mode.playAgain with correct args", () => {
    const gameManager = new GameManager(createMockBroadcaster());
    const modeSpy = { playAgain: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing, score: 100 });
    const game = createQuizGame({
        phase: GamePhase.Lobby,
        players: new Map([[player.id, player]]),
    });

    gameManager.create(game.code, game);

    gameService.playAgain(game.code, player.id);

    expect(modeSpy.playAgain).toHaveBeenCalledOnce();
    expect(modeSpy.playAgain).toHaveBeenCalledWith(game, player.id);
});

test("GameService playAgain changes phase to Lobby and calls mode.playAgain if playerId is host and active player ", () => {
    const gameManager = new GameManager(createMockBroadcaster());
    const modeSpy = { playAgain: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing, score: 100 });
    const game = createQuizGame({
        phase: GamePhase.Finished,
        players: new Map([[player.id, player]]),
        hostId: player.id,
    });

    gameManager.create(game.code, game);

    gameService.playAgain(game.code, player.id);

    expect(game.phase).toBe(GamePhase.Lobby);
    expect(modeSpy.playAgain).toHaveBeenCalledOnce();
    expect(modeSpy.playAgain).toHaveBeenCalledWith(game, player.id);
});

test("GameService playAgain changes phase to Lobby and doesn't call mode.playAgain if playerId is only host and not an active player", () => {
    const gameManager = new GameManager(createMockBroadcaster());
    const modeSpy = { playAgain: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing, score: 100 });
    const game = createQuizGame({
        phase: GamePhase.Finished,
        hostId: player.id,
    });

    gameManager.create(game.code, game);

    gameService.playAgain(game.code, player.id);

    expect(game.phase).toBe(GamePhase.Lobby);
    expect(modeSpy.playAgain).toHaveBeenCalledTimes(0);
});

// Error Paths
test("GameService playAgain throws HttpError if phase isn't Lobby or Finished", () => {
    const gameManager = new GameManager(createMockBroadcaster());
    const modeSpy = { playAgain: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameService = new GameService(gameManager, modeProvider);

    const player = createPlayer({ status: PlayerStatus.Playing, score: 100 });
    const playingGame = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });
    const resultGame = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    gameManager.create(playingGame.code, playingGame);
    gameManager.create(resultGame.code, resultGame);

    try {
        gameService.playAgain(playingGame.code, player.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBeDefined();
        expect((error as HttpError).message).toBeDefined();
    }

    try {
        gameService.playAgain(resultGame.code, player.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBeDefined();
        expect((error as HttpError).message).toBeDefined();
    }
});

test("GameService playAgain throws HttpError if playerId != hostId or a player in game", () => {
    const gameManager = new GameManager(createMockBroadcaster());
    const modeSpy = { playAgain: vi.fn() };
    const modeProvider = {
        getMode: vi.fn().mockReturnValue(modeSpy),
    } as unknown as GameModeProvider;

    const gameService = new GameService(gameManager, modeProvider);

    const playerNotInGame = createPlayer({ status: PlayerStatus.Playing });
    const playerInGame = createPlayer({ status: PlayerStatus.Playing, score: 100 });
    const game = createQuizGame({
        phase: GamePhase.Lobby,
        players: new Map([[playerInGame.id, playerInGame]]),
    });

    gameManager.create(game.code, game);

    try {
        gameService.playAgain(game.code, playerNotInGame.id);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBeDefined();
        expect((error as HttpError).message).toBeDefined();
    }
});
