import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app, gameService } from "../../../src/start.js";
import type { ErrorResponse, CreateResponse } from "../../../../shared/game/api.js";
import { GamePhase } from "../../../../shared/game/model.js";

// Happy Paths
test("/game/play-again/:id returns 204 if agent is in game", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    // post to play-again with playerAgent
    const res2 = await playerAgent.post(`/game/play-again/${code}`).send();
    expect(res2.status).toBe(204);
});

test("/game/play-again/:id returns 204 if agent is host but not in game", async () => {
    const hostAgent = SuperTest.agent(app);
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // post to play-again with hostAgent
    const res2 = await hostAgent.post(`/game/play-again/${code}`).send();
    expect(res2.status).toBe(204);
});

// Error Paths
test("/game/play-again/:id returns 400 if playerId missing from session", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    // use a new agent without a playerId stored in session
    const noPlayerIdAgent = SuperTest.agent(app);
    const res2 = await noPlayerIdAgent.post(`/game/play-again/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/play-again/:id returns 404 if game doesn't exist", async () => {
    const agent = SuperTest.agent(app);
    await agent.post("/game/create").send();

    const invalidCode = "1111";
    const res2 = await agent.post(`/game/play-again/${invalidCode}`).send();

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/play-again/:id returns 400 if phase isn't Lobby or Finished", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    // start sets phase to Playing, post to /play-again
    await hostAgent.post(`/game/start/${code}`).send();

    const res2 = await playerAgent.post(`/game/play-again/${code}`).send();

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();

    // set phase to RoundResult, post to /play-again
    const game = gameService["gameManager"].get(code)!;
    game.phase = GamePhase.RoundResult;

    const res3 = await playerAgent.post(`/game/play-again/${code}`).send();

    expect(res3.status).toBe(400);
    expect((res3.body as ErrorResponse).error).toBeDefined();
});

test("/game/play-again/:id returns 403 if player isn't host or in game", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // have agent create a new game just to get a playerId for it's session
    const notHostOrPlayerAgent = SuperTest.agent(app);
    await notHostOrPlayerAgent.post("/game/create").send();

    // have agent post /play-again to game it's not host of or player in
    const res2 = await notHostOrPlayerAgent.post(`/game/play-again/${code}`).send();

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});
