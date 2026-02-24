import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app, gameService } from "../../../src/start.js";
import type { ErrorResponse, CreateResponse } from "../../../../shared/game/api.js";
import { GamePhase } from "../../../../shared/game/model.js";

// Happy Paths
test("/game/next-round returns 204 for expected behaviour", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    // submit answer so phase goes to RoundResult
    await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    // post to /next-round with hostAgent
    const res2 = await hostAgent.post(`/game/next-round/${code}`).send();

    expect(res2.status).toBe(204);
});

// Error Paths
test("/game/next-round returns 400 if playerId missing from session", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    // submit answer so phase goes to RoundResult
    await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    // use a new agent without a playerId stored in session
    const noPlayerIdAgent = SuperTest.agent(app);
    const res2 = await noPlayerIdAgent.post(`/game/next-round/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/next-round returns 404 if game doesn't exist", async () => {
    const agent = SuperTest.agent(app);
    await agent.post("/game/create").send();

    const invalidCode = "1111";
    const res2 = await agent.post(`/game/next-round/${invalidCode}`).send();

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/next-round returns 403 if playerId != hostId", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    // submit answer so phase goes to RoundResult
    await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 50 });

    // use player agent to start which has playerId != hostId
    const res2 = await playerAgent.post(`/game/next-round/${code}`).send();

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/next-round returns 400 if phase isn't RoundResult", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    // post to /next-round while phase is Lobby
    const res2 = await hostAgent.post(`/game/next-round/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();

    // change phase to Playing and try calling next-round
    const game = gameService["gameManager"].get(code)!;

    game.phase = GamePhase.Playing;
    const res3 = await hostAgent.post(`/game/next-round/${code}`).send();

    expect(res3.status).toBe(400);
    expect((res3.body as ErrorResponse).error).toBeDefined();

    // change phase to Finished and try calling next-round
    game.phase = GamePhase.Finished;
    const res4 = await hostAgent.post(`/game/next-round/${code}`).send();

    expect(res4.status).toBe(400);
    expect((res4.body as ErrorResponse).error).toBeDefined();
});

test("/game/next-round returns 400 if no players in game", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // set phase to RoundResult
    const game = gameService["gameManager"].get(code)!;
    game.phase = GamePhase.RoundResult;

    // try calling next-round without any players in game
    const res2 = await hostAgent.post(`/game/next-round/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});
