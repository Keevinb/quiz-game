import { expect, test, vi } from "vitest";
import { QuizGameMode } from "@src/service/modes/quizMode.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { QuestionService } from "@src/service/question.js";

const quizMode = new QuizGameMode(createMockBroadcaster(), new QuestionService());

// Happy paths
test("QuizGameMode startGame moves phase to playing and broadcasts game-started event", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        players: new Map([[player.id, player]]),
    });

    const broadcastSpy = vi.spyOn(quizMode["broadcaster"], "sendToRoom");

    const now = Date.now();
    quizMode.startGame(game);

    const round = game.modeState.rounds[0]!;

    expect(game.phase).toBe(GamePhase.Playing);
    expect(game.currentRoundIndex).toBe(0);
    expect(round.endsAt).toBeGreaterThanOrEqual(now + game.settings.roundDurationSeconds * 1000);
    expect(game.roundTimer).toBeDefined();

    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(
        game.code,
        "game-started",
        round.question.text,
        round.endsAt,
        Array.from(game.players.values()),
    );
});

test("QuizGameMode startGame ends round automatically after timer expires", () => {
    vi.useFakeTimers();

    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        players: new Map([[player.id, player]]),
    });

    quizMode.startGame(game);

    expect(game.phase).toBe(GamePhase.Playing);

    vi.advanceTimersByTime((game.settings.roundDurationSeconds + 1) * 1000);

    expect(game.phase).toBe(GamePhase.RoundResult);
    expect(game.roundTimer).toBeUndefined();

    vi.useRealTimers();
});

// // Error paths
test("QuizGameMode startGame throws HttpError with status 400 if phase isn't lobby", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const playingGame = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.startGame(playingGame);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }

    const resultGame = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.startGame(resultGame);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }

    const finishedGame = createQuizGame({
        phase: GamePhase.Finished,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.startGame(finishedGame);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }
});

test("QuizGameMode startGame throws HttpError with status 400 if there are no players in game", () => {
    const noPlayersGame = createQuizGame();

    try {
        quizMode.startGame(noPlayersGame);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }

    const player = createPlayer({ status: PlayerStatus.Lobby });
    const onlyLobbyPlayersGame = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.startRound(onlyLobbyPlayersGame);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }
});
