import { expect, test, vi } from "vitest";
import { QuizGameMode } from "../../../../src/service/modes/quizMode";
import { createMockBroadcaster } from "../../../setup/mocks";
import { createPlayer, createQuizGame } from "../../../setup/factories";
import { GamePhase, PlayerStatus } from "../../../../../shared/game/model";
import { HttpError } from "../../../../src/router/httpError";
import { QuestionService } from "../../../../src/service/question";

const quizMode = new QuizGameMode(createMockBroadcaster(), new QuestionService());

// Happy paths
test("QuizGameMode submitAnswer add answer to round answers, calc. score -> put in round scores and add to total score", () => {
    const player = createPlayer({ score: 5, status: PlayerStatus.Playing });
    const extraPlayer = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([
            [player.id, player],
            [extraPlayer.id, extraPlayer],
        ]),
        currentRoundIndex: 1, // correct answer is 1 for this question
    });

    const broadcastSpy = vi.spyOn(quizMode["broadcaster"], "sendToRoom");

    quizMode.submitAnswer(game, player.id, 100);

    const round = game.modeState.rounds[game.currentRoundIndex]!;

    expect(round).toBeDefined();
    expect(player.score).toBe(5 + 99); // 100 - 1 = 99,
    expect(round.answers.get(player.id)).toBe(100);
    expect(round.scores.get(player.id)).toBe(99);

    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(game.code, "player-answered", player.id);
});

test("QuizGameMode submitAnswer correct answer gives score of -10", () => {
    const player = createPlayer({ score: 5, status: PlayerStatus.Playing });
    const extraPlayer = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([
            [player.id, player],
            [extraPlayer.id, extraPlayer],
        ]),
        currentRoundIndex: 1, // correct answer is 1 for this question
    });

    quizMode.submitAnswer(game, player.id, 1);

    const round = game.modeState.rounds[game.currentRoundIndex]!;

    expect(round).toBeDefined();
    expect(player.score).toBe(-5); // 5 + (-10) = -5,
    expect(round.answers.get(player.id)).toBe(1);
    expect(round.scores.get(player.id)).toBe(-10);
});

// // Error paths
test("QuizGameMode submitAnswer throws HttpError with status 403 if player's status isn't Playing", () => {
    const player = createPlayer({ status: PlayerStatus.Lobby });
    const game = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.submitAnswer(game, player.id, 100);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(403);
    }
});

test("QuizGameMode submitAnswer throws HttpError with status 409 if phase isn't Playing", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const lobbyGame = createQuizGame({
        phase: GamePhase.Lobby,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.submitAnswer(lobbyGame, player.id, 100);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(409);
    }

    const resultGame = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.submitAnswer(resultGame, player.id, 100);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(409);
    }

    const finishedGame = createQuizGame({
        phase: GamePhase.Finished,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.submitAnswer(finishedGame, player.id, 100);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(409);
    }
});

test("QuizGameMode submitAnswer throws HttpError with status 400 if answer isn't 0-100", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });

    try {
        quizMode.submitAnswer(game, player.id, 101);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }

    try {
        quizMode.submitAnswer(game, player.id, -1);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }
});

test("QuizGameMode submitAnswer throws HttpError with status 409 if player answer same question twice", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });

    quizMode.submitAnswer(game, player.id, 50);

    try {
        quizMode.submitAnswer(game, player.id, 55);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(409);
    }
});
