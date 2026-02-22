import { expect, test } from "vitest";
import { QuizGameMode } from "../../../../src/service/modes/quizMode";
import { createMockBroadcaster } from "../../../setup/mocks";
import { createGameWithEmptyRounds, createPlayer } from "../../../setup/factories";
import { PlayerStatus } from "../../../../../shared/game/model";
import { HttpError } from "../../../../src/router/httpError";
import { QuestionService } from "../../../../src/service/question";

const quizMode = new QuizGameMode(createMockBroadcaster(), new QuestionService());

// Happy paths
test("quizMode:initialize initalizes the game with rounds, kicks out players not in lobby", async () => {
    const playerInLobby = createPlayer();
    const playerNotInLobby = createPlayer({ status: PlayerStatus.Playing });

    const game = createGameWithEmptyRounds({
        players: new Map([
            [playerInLobby.id, playerInLobby],
            [playerNotInLobby.id, playerNotInLobby],
        ]),
    });

    await quizMode.initialize(game);

    expect(game.modeState.rounds.length).toBe(game.settings.roundCount);
    expect(game.players.has(playerInLobby.id)).toBeTruthy();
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
