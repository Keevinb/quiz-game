import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app, gameService } from "../../../src/start";
import { createPlayer, createQuizGame } from "../../setup/factories";
import { ErrorResponse, StartRequest } from "../../../../shared/game/api";
import { GamePhase } from "../../../../shared/game/model";

const request = SuperTest(app);

// Happy Paths
test("/game/start correctly allows host to start game returns 200", async () => {
    const player = createPlayer();
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameService["gameManager"].create(game.code, game);
    const startRequest: StartRequest = { hostId: game.hostId };

    const res = await request.post(`/game/start/${game.code}`).send(startRequest);

    expect(res.status).toBe(200);
    expect(game.phase).toBe(GamePhase.Playing);
    expect(game.modeState.rounds.length).toBeGreaterThan(0);
});

// Error Paths
test("/game/start returns 404 if game doesn't exist", async () => {
    const player = createPlayer();
    const game = createQuizGame({ players: new Map([[player.id, player]]) });
    gameService["gameManager"].create(game.code, game);
    const startRequest: StartRequest = { hostId: game.hostId };

    const invalidCode = "1111";
    const res = await request.post(`/game/start/${invalidCode}`).send(startRequest);

    expect(res.status).toBe(404);
    expect((res.body as ErrorResponse).error).toBeDefined();
});

test("/game/start returns 409 if game phase isn't lobby", async () => {
    const player = createPlayer();

    const playingGame = createQuizGame({
        players: new Map([[player.id, player]]),
        phase: GamePhase.Playing,
        hostId: player.id,
    });

    const resultGame = createQuizGame({
        players: new Map([[player.id, player]]),
        phase: GamePhase.Playing,
        hostId: player.id,
    });

    const finishedGame = createQuizGame({
        players: new Map([[player.id, player]]),
        phase: GamePhase.Playing,
        hostId: player.id,
    });

    gameService["gameManager"].create(playingGame.code, playingGame);
    gameService["gameManager"].create(resultGame.code, resultGame);
    gameService["gameManager"].create(finishedGame.code, finishedGame);

    const startRequest: StartRequest = { hostId: player.id };

    const playingRes = await request.post(`/game/start/${playingGame.code}`).send(startRequest);
    const resultRes = await request.post(`/game/start/${resultGame.code}`).send(startRequest);
    const finishedRes = await request.post(`/game/start/${finishedGame.code}`).send(startRequest);

    expect(playingRes.status).toBe(400);
    expect((playingRes.body as ErrorResponse).error).toBeDefined();

    expect(resultRes.status).toBe(400);
    expect((resultRes.body as ErrorResponse).error).toBeDefined();

    expect(finishedRes.status).toBe(400);
    expect((finishedRes.body as ErrorResponse).error).toBeDefined();
});

test("/game/start returns 400 if game doesn't have any players", async () => {
    const game = createQuizGame({ hostId: "abcd" });
    gameService["gameManager"].create(game.code, game);
    const startRequest: StartRequest = { hostId: "abcd" };

    const res = await request.post(`/game/start/${game.code}`).send(startRequest);

    expect(res.status).toBe(400);
    expect((res.body as ErrorResponse).error).toBeDefined();
});
