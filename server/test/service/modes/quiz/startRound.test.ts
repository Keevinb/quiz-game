import { expect, test, vi } from "vitest";
import { QuizGameMode } from "../../../../src/service/modes/quizMode";
import { createMockBroadcaster } from "../../../setup/mocks";
import { createPlayer, createQuizGame } from "../../../setup/factories";
import { GamePhase, PlayerStatus } from "../../../../../shared/game/model";
import { HttpError } from "../../../../src/router/httpError";
import { QuestionService } from "../../../../src/service/question";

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
