import { expect, test } from "vitest";
import SuperTest from "supertest";
import { app, lobbyService } from "@src/start.js";
import type { CreateResponse } from "@shared/game/api.js";
import { GamePhase } from "@shared/game/model.js";

// Happy Paths
test("/game/host-player/:code returns 204 for happy path", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // join game the game as a player with host agent
    const res2 = await hostAgent.post(`/game/host-player/${code}`).send({ name: "Jesper" });

    expect(res2.status).toBe(204);
});

// Error Paths
test("/game/host-player/:code returns 400 if missing playerId from session", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const noPlayerIdAgent = SuperTest.agent(app);
    const res2 = await noPlayerIdAgent.post(`/game/host-player/${code}`).send({ name: "Jesper" });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});

test("/game/host-player/:code returns 404 if game code doesn't exist", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    await hostAgent.post(`/game/host-player/${code}`).send({ name: "Jesper" });

    // post with invalid code
    const invalidCode = "1111";
    const res2 = await hostAgent.post(`/game/host-player/${invalidCode}`).send({ name: "Jesper" });

    expect(res2.status).toBe(404);
    expect(res2.body.error).toBeDefined();
});

test("/game/host-player/:code returns 400 if game.phase isn't lobby", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const game = lobbyService["gameManager"].get(code)!;

    // set phase to Playing
    game.phase = GamePhase.Playing;

    const res2 = await hostAgent.post(`/game/host-player/${code}`).send({ name: "Jesper" });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();

    // set phase to RoundResult
    game.phase = GamePhase.RoundResult;

    const res3 = await hostAgent.post(`/game/host-player/${code}`).send({ name: "Jesper" });

    expect(res3.status).toBe(400);
    expect(res3.body.error).toBeDefined();

    // set phase to Finished
    game.phase = GamePhase.Finished;

    const res4 = await hostAgent.post(`/game/host-player/${code}`).send({ name: "Jesper" });

    expect(res4.status).toBe(400);
    expect(res4.body.error).toBeDefined();
});

test("/game/host-player/:code returns 403 if player isn't host", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const notHostAgent = SuperTest.agent(app);
    await notHostAgent.post(`/game/join/${code}`).send({ playerName: "Jesper" });

    // post with not host agent
    const res2 = await notHostAgent.post(`/game/host-player/${code}`).send({ name: "Kevin" });

    expect(res2.status).toBe(403);
    expect(res2.body.error).toBeDefined();
});

// Validation
test("/game/host-player/:code returns 400 if request body is empty", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await hostAgent.post(`/game/host-player/${code}`).send();

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});

test("/game/host-player/:code returns 400 if name is empty string", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await hostAgent.post(`/game/host-player/${code}`).send({ name: "" });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});

test("/game/host-player/:code returns 400 if name is too long", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await hostAgent
        .post(`/game/host-player/${code}`)
        .send({ name: "TooLongPlayerNameWithMoreThan20Characters" });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});

test("/game/host-player/:code returns 400 if name is not a string", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await hostAgent.post(`/game/host-player/${code}`).send({ name: 1234 });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});
