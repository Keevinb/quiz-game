import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app, gameService } from "@src/start.js";
import type { ErrorResponse, CreateResponse } from "@shared/game/api.js";
import { GamePhase } from "@shared/game/model.js";

// Happy Paths
test("/game/submit-answer returns 204 for expected behaviour", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    const res2 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(res2.status).toBe(204);
});

// Error Paths
test("/game/submit-answer returns 400 if playerId missing from session", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    const noPlayerIdAgent = SuperTest.agent(app);
    const res2 = await noPlayerIdAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/submit-answer returns 404 if game doesn't exist", async () => {
    const agent = SuperTest.agent(app);
    const res1 = await agent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await agent.post(`/game/start/${code}`).send();

    const invalidCode = "1111";
    const res2 = await playerAgent.post(`/game/submit-answer/${invalidCode}`).send({ answer: 50 });

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/submit-answer returns 403 if player not in game", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    // host agent is not in game by default
    const res2 = await hostAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/submit-answer returns 403 if player.status isn't Playing", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    await hostAgent.post(`/game/start/${code}`).send();

    // join lobby after game started -> player.status = Lobby
    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    const res2 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/submit-answer returns 409 if game phase isn't Playing", async () => {
    const hostAgent = SuperTest.agent(app);

    // create game using host agent saving the hosts playerId in session
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // join game with player agent
    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    const game = gameService["gameManager"].get(code)!;

    // try to submit answer from Lobby phase
    game.phase = GamePhase.Lobby;
    const lobbyRes = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(lobbyRes.status).toBe(409);
    expect((lobbyRes.body as ErrorResponse).error).toBeDefined();

    // change game phase to RoundResult and try to submit answer
    game!.phase = GamePhase.RoundResult;
    const resultRes = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(resultRes.status).toBe(409);
    expect((resultRes.body as ErrorResponse).error).toBeDefined();

    // change game phase to Finished and try to submit answer
    game!.phase = GamePhase.Finished;
    const finishedRes = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(finishedRes.status).toBe(409);
    expect((finishedRes.body as ErrorResponse).error).toBeDefined();
});

test("/game/submit-answer returns 400 if answer is out of bounds", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    // 101 > 100
    const res2 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 101 });

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();

    // -1 < 0
    const res3 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: -1 });

    expect(res3.status).toBe(400);
    expect((res3.body as ErrorResponse).error).toBeDefined();
});

test("/game/submit-answer returns 409 if player already answered this round", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    const extraPlayerAgent = SuperTest.agent(app);
    await extraPlayerAgent.post(`/game/join/${code}`).send({ playerName: "Fred" });

    await hostAgent.post(`/game/start/${code}`).send();

    const res2 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    expect(res2.status).toBe(204);

    // answer twice
    const res3 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 55 });

    expect(res3.status).toBe(409);
    expect((res3.body as ErrorResponse).error).toBeDefined();
});

// Validation
test("/game/submit-answer returns 400 if answer is not an int", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    const res2 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 5.3 });

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();

    // -1 < 0
    const res3 = await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: "50" });

    expect(res3.status).toBe(400);
    expect((res3.body as ErrorResponse).error).toBeDefined();
});
