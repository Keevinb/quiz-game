import { expect, test, vi } from "vitest";
import { QuizGameMode } from "@src/service/modes/quizMode.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { DEFAULT_ANSWER } from "@shared/constants.js";
import { QuestionService } from "@src/service/question.js";

const quizMode = new QuizGameMode(createMockBroadcaster(), new QuestionService());

// Happy paths
test("QuizGameMode endRound sets phase to RoundResult, sets default answers and broadcasts round-ended", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const game = createQuizGame({
        phase: GamePhase.Playing,
        players: new Map([[player.id, player]]),
    });

    const broadcastSpy = vi.spyOn(quizMode["broadcaster"], "sendToRoom");

    quizMode.endRound(game);

    const round = game.modeState.rounds[game.currentRoundIndex]!;
    const score =
        round.question.answer === DEFAULT_ANSWER
            ? -10
            : Math.abs(round.question.answer - DEFAULT_ANSWER);

    expect(game.phase).toBe(GamePhase.RoundResult);
    expect(game.roundTimer).toBeUndefined();
    expect(player.score).toBe(score);

    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(
        game.code,
        "round-ended",
        round.question.text,
        round.question.answer,
        Object.fromEntries(round.scores),
        Object.fromEntries(round.answers),
        [player],
    );
});

// // Error paths
test("QuizGameMode endRound returns early if phase isn't Playing", () => {
    const player = createPlayer({ status: PlayerStatus.Playing });
    const lobbyGame = createQuizGame({
        phase: GamePhase.Lobby,
        players: new Map([[player.id, player]]),
    });

    quizMode.endRound(lobbyGame);
    expect(lobbyGame.phase).toBe(GamePhase.Lobby);

    const resultGame = createQuizGame({
        phase: GamePhase.RoundResult,
        players: new Map([[player.id, player]]),
    });

    quizMode.endRound(resultGame);
    expect(resultGame.phase).toBe(GamePhase.RoundResult);

    const finishedGame = createQuizGame({
        phase: GamePhase.Finished,
        players: new Map([[player.id, player]]),
    });

    quizMode.endRound(finishedGame);
    expect(finishedGame.phase).toBe(GamePhase.Finished);
});
