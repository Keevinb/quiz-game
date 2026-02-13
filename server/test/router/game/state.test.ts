import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "../../../src/start";
import { GameMode, GamePhase } from "../../../../shared/game/model";
import {
    CreateResponse,
    ErrorResponse,
    JoinResponse,
    StateResponse,
} from "../../../../shared/game/api";
import { DEFAULT_DURATION, DEFAULT_ROUNDS } from "../../../../shared/constants";

// Happy Paths
test("/game/state correctly returns client state for host and players", async () => {
    const hostAgent = SuperTest.agent(app);

    // create game with host agent
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // join game with player agent
    const playerAgent = SuperTest.agent(app);
    const res2 = await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    expect((res2.body as JoinResponse).playerId).toBeDefined();

    // get state with host agent
    const res3 = await hostAgent.get(`/game/state/${code}`).send();
    const hostState = (res3.body as StateResponse).state;

    expect(res3.status).toBe(200);
    expect(hostState).toBeDefined();
    expect(hostState.code).toBe(code);
    expect(hostState.currentRoundIndex).toBe(0);
    expect(hostState.mode).toBe(GameMode.Quiz);
    expect(hostState.phase).toBe(GamePhase.Lobby);
    expect(hostState.settings.roundCount).toBe(DEFAULT_ROUNDS);
    expect(hostState.settings.roundDurationSeconds).toBe(DEFAULT_DURATION);

    // get state with player agent
    const res4 = await playerAgent.get(`/game/state/${code}`).send();
    const playerState = (res4.body as StateResponse).state;

    expect(res4.status).toBe(200);
    expect(playerState).toBeDefined();
    expect(playerState.code).toBe(code);
    expect(playerState.currentRoundIndex).toBe(0);
    expect(playerState.mode).toBe(GameMode.Quiz);
    expect(playerState.phase).toBe(GamePhase.Lobby);
    expect(playerState.settings.roundCount).toBe(DEFAULT_ROUNDS);
    expect(playerState.settings.roundDurationSeconds).toBe(DEFAULT_DURATION);
});

// Error Paths
test("/game/state returns 404 Game not found if code doesn't exist", async () => {
    const hostAgent = SuperTest.agent(app);

    const res1 = await hostAgent.post("/game/create").send();
    expect((res1.body as CreateResponse).code).toBeDefined();

    const invalidCode = "1111";
    const res2 = await hostAgent.get(`/game/state/${invalidCode}`).send();
    const body2 = res2.body as ErrorResponse;
    const errorMsg = body2.error;

    expect(res2.status).toBe(404);
    expect(errorMsg).toBeDefined();
});

test("/game/state returns 403 if playerId/hostId is invalid", async () => {
    const hostAgent = SuperTest.agent(app);

    // create game with host agent saving hosts' playerId in session
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;
    expect(code).toBeDefined();

    // create game with wrong agent giving the agent a playerId saved in session
    const wrongAgent = SuperTest.agent(app);
    const res2 = await wrongAgent.post("/game/create").send();
    expect(res2.status).toBe(201);

    // try to start the game with wrong agent
    const res3 = await wrongAgent.get(`/game/state/${code}`).send();
    const errorMsg = (res3.body as ErrorResponse).error;

    expect(res3.status).toBe(403);
    expect(errorMsg).toBeDefined();
});
