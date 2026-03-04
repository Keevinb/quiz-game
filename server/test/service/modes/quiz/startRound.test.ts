import { expect, test, vi } from "vitest";
import { QuizGameMode } from "@src/service/modes/quizMode.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { QuestionService } from "@src/service/question.js";
import { DEFAULT_ROUNDS } from "@shared/constants.js";

const quizMode = new QuizGameMode(createMockBroadcaster(), new QuestionService());

// Happy paths
test("QuizGameMode startRound moves phase to playing, increments round and broadcasts round-started event", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    const broadcastSpy = vi.spyOn(quizMode["broadcaster"], "sendToRoom");

    const now = Date.now();
    quizMode.startRound(game);

    const round = game.modeState.rounds[game.currentRoundIndex]!;

    expect(game.phase).toBe(GamePhase.Playing);
    expect(game.currentRoundIndex).toBe(1);
    expect(round.endsAt).toBeGreaterThanOrEqual(now + game.settings.roundDurationSeconds * 1000);
    expect(game.roundTimer).toBeDefined();

    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(
        game.code,
        "round-started",
        round.question.text,
        round.endsAt,
        game.currentRoundIndex,
    );
});

test("QuizGameMode startRound ends round automatically after timer expires", () => {
    vi.useFakeTimers();

    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    quizMode.startRound(game);

    expect(game.phase).toBe(GamePhase.Playing);

    vi.advanceTimersByTime((game.settings.roundDurationSeconds + 1) * 1000);

    expect(game.phase).toBe(GamePhase.RoundResult);
    expect(game.roundTimer).toBeUndefined();

    vi.useRealTimers();
});

test("QuizGameMode startRound ends game if there are no more rounds left, broadcasts game-finished", () => {
    const player = createPlayer({ status: PlayerStatus.Playing, score: 100 });
    const game = createQuizGame({
        currentRoundIndex: DEFAULT_ROUNDS - 1,
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    const broadcastSpy = vi.spyOn(quizMode["broadcaster"], "sendToRoom");

    quizMode.startRound(game);

    expect(game.phase).toBe(GamePhase.Finished);

    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(
        game.code,
        "game-finished",
        Object.fromEntries(
            [...game.players.values()]
                .filter((p) => p.status === PlayerStatus.Playing)
                .map((p) => [p.id, p.score]),
        ),
    );
});

// // Error paths
test("QuizGameMode startRound throws HttpError with status 400 if phase isn't RoundResult", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const lobbyGame = createQuizGame({
        phase: GamePhase.Lobby,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.startRound(lobbyGame);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }

    const playingGame = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.startRound(playingGame);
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
        quizMode.startRound(finishedGame);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }
});

test("QuizGameMode startRound throws HttpError with status 400 if there are no active players in game", () => {
    const noPlayersGame = createQuizGame({ phase: GamePhase.RoundResult });

    try {
        quizMode.startRound(noPlayersGame);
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
