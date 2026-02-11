import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "../../../src/start";
import { GameMode, GamePhase } from "../../../../shared/game/model";
import {
    CreateResponse,
    ErrorResponse,
    StateRequest,
    StateResponse,
} from "../../../../shared/game/api";
import { DEFAULT_DURATION, DEFAULT_ROUNDS } from "../../../../shared/constants";

const request = SuperTest(app);

// Happy Paths
test("/game/state correctly returns client state", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const stateRequest: StateRequest = { playerId: body1.hostId };
    const res2 = await request.get(`/game/state/${body1.code}`).send(stateRequest);
    const body2 = res2.body as StateResponse;
    const state = body2.state;

    expect(res2.status).toBe(200);
    expect(state).toBeDefined();
    expect(state.code).toBe(body1.code);
    expect(state.currentRoundIndex).toBe(0);
    expect(state.mode).toBe(GameMode.Quiz);
    expect(state.phase).toBe(GamePhase.Lobby);
    expect(state.settings.roundCount).toBe(DEFAULT_ROUNDS);
    expect(state.settings.roundDurationSeconds).toBe(DEFAULT_DURATION);
});

// Error Paths
test("/game/state returns 404 Game not found if code doesn't exist", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const invalidCode = "1111";
    const stateRequest: StateRequest = { playerId: body1.hostId };
    const res2 = await request.get(`/game/state/${invalidCode}`).send(stateRequest);
    const body2 = res2.body as ErrorResponse;
    const errorMsg = body2.error;

    expect(res2.status).toBe(404);
    expect(errorMsg).toBeDefined();
});

test("/game/state returns 403 if playerId/hostId is invalid", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const invalidId = "1111";
    const stateRequest: StateRequest = { playerId: invalidId };
    const res2 = await request.get(`/game/state/${body1.code}`).send(stateRequest);
    const body2 = res2.body as ErrorResponse;
    const errorMsg = body2.error;

    expect(res2.status).toBe(403);
    expect(errorMsg).toBeDefined();
});
