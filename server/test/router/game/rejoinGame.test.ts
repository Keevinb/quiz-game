import SuperTest from "supertest";
import { expect, test } from "vitest";
import { app } from "@src/start.js";
import type {
    CreateResponse,
    ErrorResponse,
    JoinRequest,
    RejoinGameResponse,
    SubmitRequest,
} from "@shared/game/api.js";

// Happy Paths
test("/game/rejoin-game returns 200 with correct state for player", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" } as JoinRequest);

    await hostAgent.post(`/game/start/${code}`).send();

    const res2 = await playerAgent.post(`/game/rejoin-game/${code}`).send();
    const body = res2.body as RejoinGameResponse;

    expect(res2.status).toBe(200);
    expect(body.playerId).toBeDefined();
    expect(body.clientState).toBeDefined();
    expect(body.hasAnswered).toBe(false);
    expect(body.isHost).toBe(false);
    expect(body.isHostPlayer).toBe(false);
    expect(body.answeredPlayers).toEqual([]);
});

test("/game/rejoin-game returns hasAnswered true if player has submitted answer", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" } as JoinRequest);

    await hostAgent.post(`/game/start/${code}`).send();

    await playerAgent.post(`/game/submit-answer/${code}`).send({ answer: 49 } as SubmitRequest);

    const res2 = await playerAgent.post(`/game/rejoin-game/${code}`).send();
    const body = res2.body as RejoinGameResponse;

    expect(res2.status).toBe(200);
    expect(body.hasAnswered).toBe(true);
    expect(body.answeredPlayers).toContain(body.playerId);
});

// Error Paths
test("/game/rejoin-game return 400 if playerId is missing from session", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const noPlayerIdAgent = SuperTest.agent(app);
    const res2 = await noPlayerIdAgent.post(`/game/rejoin-game/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/rejoin-game returns 404 if game doesn't exist", async () => {
    const agent = SuperTest.agent(app);

    await agent.post("/game/create").send();

    const wrongCode = "1111";
    const res = await agent.post(`/game/rejoin-game/${wrongCode}`).send();

    expect(res.status).toBe(404);
    expect((res.body as ErrorResponse).error).toBeDefined();
});

test("/game/rejoin-game returns 403 if player isnt in game or host", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    await hostAgent.post(`/game/start/${code}`).send();

    const otherGameAgent = SuperTest.agent(app);
    await otherGameAgent.post("/game/create").send();

    const res2 = await otherGameAgent.post(`/game/rejoin-game/${code}`).send();

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});
