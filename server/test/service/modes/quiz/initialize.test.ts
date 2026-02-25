import { expect, test } from "vitest";
import { QuizGameMode } from "@src/service/modes/quizMode.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { createGameWithEmptyRounds, createPlayer } from "@test/setup/factories.js";
import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { QuestionService } from "@src/service/question.js";

const quizMode = new QuizGameMode(createMockBroadcaster(), new QuestionService());

// Happy paths
test("quizMode:initialize initalizes the game with rounds", async () => {
    const playerInLobby = createPlayer();
    const game = createGameWithEmptyRounds({
        players: new Map([[playerInLobby.id, playerInLobby]]),
    });

    await quizMode.initialize(game);

    expect(game.modeState.rounds.length).toBe(game.settings.roundCount);
    expect(game.players.has(playerInLobby.id)).toBeTruthy();
});

test("quizMode:initialize initalizes kicks out players not in lobby, resets score", async () => {
    const playerInLobby = createPlayer();
    const playerNotInLobby = createPlayer({ status: PlayerStatus.Playing, score: 100 });

    const game = createGameWithEmptyRounds({
        phase: GamePhase.Finished,
        players: new Map([
            [playerInLobby.id, playerInLobby],
            [playerNotInLobby.id, playerNotInLobby],
        ]),
    });

    await quizMode.initialize(game);

    expect(game.modeState.rounds.length).toBe(game.settings.roundCount);
    expect(game.players.has(playerInLobby.id)).toBeTruthy();
    expect(game.players.get(playerInLobby.id)!.score).toBe(0);
    expect(game.players.has(playerNotInLobby.id)).toBeFalsy();
});

// // Error paths
test("quizMode:initialize throws HttpError with status 400 if there are no players in game", async () => {
    const game = createGameWithEmptyRounds();

    try {
        await quizMode.initialize(game);
        expect.fail("Expected HttpError");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).statusCode).toBe(400);
    }
});
