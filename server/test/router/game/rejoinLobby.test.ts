import SuperTest from "supertest";
import { expect, test } from "vitest";
import { app } from "@src/start.js";
import type {
    CreateResponse,
    ErrorResponse,
    JoinRequest,
    RejoinGameResponse,
    RejoinLobbyResponse,
    SubmitRequest,
} from "@shared/game/api.js";

// Happy Paths
test("/game/rejoin-lobby returns 200 with correct state for player", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" } as JoinRequest);

    const res2 = await playerAgent.post(`/game/rejoin-lobby/${code}`).send();
    const body = res2.body as RejoinGameResponse;

    expect(res2.status).toBe(200);
    expect(body.playerId).toBeDefined();
    expect(body.clientState).toBeDefined();
    expect(body.isHost).toBe(false);
    expect(body.isHostPlayer).toBe(false);
});

test("/game/rejoin-lobby returns isHost true and isHostPlayer false for presenter-host", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    const res2 = await hostAgent.post(`/game/rejoin-lobby/${code}`).send();
    const body = res2.body as RejoinLobbyResponse;

    expect(res2.status).toBe(200);
    expect(body.isHost).toBe(true);
    expect(body.isHostPlayer).toBe(false);
});

test("/game/rejoin-lobby returns isHostPlayer true for player-host", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    await hostAgent.post(`/game/host-player/${code}`).send({ name: "Fred" });

    const res2 = await hostAgent.post(`/game/rejoin-lobby/${code}`).send();
    const body = res2.body as RejoinLobbyResponse;

    expect(res2.status).toBe(200);
    expect(body.isHost).toBe(true);
    expect(body.isHostPlayer).toBe(true);
});

// Error Paths
test("/game/rejoin-lobby return 400 if playerId is missing from session", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const noPlayerIdAgent = SuperTest.agent(app);
    const res2 = await noPlayerIdAgent.post(`/game/rejoin-lobby/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/rejoin-lobby returns 404 if game doesn't exist", async () => {
    const agent = SuperTest.agent(app);

    await agent.post("/game/create").send();

    const wrongCode = "1111";
    const res = await agent.post(`/game/rejoin-lobby/${wrongCode}`).send();

    expect(res.status).toBe(404);
    expect((res.body as ErrorResponse).error).toBeDefined();
});

test("/game/rejoin-lobby returns 403 if player isnt in game or host", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const otherGameAgent = SuperTest.agent(app);
    await otherGameAgent.post("/game/create").send();

    const res2 = await otherGameAgent.post(`/game/rejoin-lobby/${code}`).send();

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});
