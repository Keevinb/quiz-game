import { PlayerStatus } from "@shared/game/model.js";
import { QuizGameMode } from "@src/service/modes/quizMode.js";
import { QuestionService } from "@src/service/question.js";
import { createPlayer, createQuizGame } from "@test/setup/factories.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";
import { expect, test } from "vitest";

const quizMode = new QuizGameMode(createMockBroadcaster(), new QuestionService());

test("QuizGameMode playAgain changes player status to lobby and score to 0", () => {
    const player = createPlayer({ status: PlayerStatus.Playing, score: 100 });
    const game = createQuizGame({ players: new Map([[player.id, player]]) });

    quizMode.playAgain(game, player.id);

    expect(player.status).toBe(PlayerStatus.Lobby);
    expect(player.score).toBe(0);
});
