import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";
import type { ErrorResponse, CreateResponse } from "@shared/game/api.js";

// Happy Paths
test("/game/leave returns 204 for player leaving", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Jesper" });

    const res2 = await playerAgent.post(`/game/leave/${code}`).send();

    expect(res2.status).toBe(204);
});

test("/game/leave returns 204 for host leaving", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await hostAgent.post(`/game/leave/${code}`).send();

    expect(res2.status).toBe(204);
});

// Error Paths
test("/game/leave returns 400 if playerId missing from session", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const noPlayerIdAgent = SuperTest.agent(app);
    const res2 = await noPlayerIdAgent.post(`/game/leave/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/leave returns 404 if game doesn't exist", async () => {
    const agent = SuperTest.agent(app);
    await agent.post("/game/create").send();

    const wrongCode = "1111";
    const res2 = await agent.post(`/game/leave/${wrongCode}`).send();

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/leave returns 404 if player isnt in game or host", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const otherGameAgent = SuperTest.agent(app);
    await otherGameAgent.post("/game/create").send();

    const res2 = await otherGameAgent.post(`/game/leave/${code}`).send();

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});
