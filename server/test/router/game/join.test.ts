import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app, lobbyService } from "@src/start.js";
import type { CreateResponse, ErrorResponse, JoinRequest, JoinResponse } from "@shared/game/api.js";
import { MAX_PLAYERS } from "@shared/constants.js";
import { createPlayer } from "@test/setup/factories.js";

const request = SuperTest(app);

// Happy Paths
test("/game/join correctly allows player to join game", async () => {
    const res1 = await request.post("/game/create");
    const code = (res1.body as CreateResponse).code;

    const joinRequest: JoinRequest = { playerName: "Kevin" };
    const res2 = await request.post(`/game/join/${code}`).send(joinRequest);

    const body2 = res2.body as JoinResponse;

    expect(res2.status).toBe(200);
    expect(body2.playerId).toBeDefined();
    expect(body2.clientState).toBeDefined();
    expect(body2.clientState.code).toBe(code);
    expect(body2.clientState.players.find((p) => p.name === "Kevin")).toBeDefined();
});

// Error Paths
test("/game/join returns 404 if game doesn't exist", async () => {
    const res = await request.post(`/game/join/1234`).send({ playerName: "Kevin" });
    const body = res.body as ErrorResponse;

    expect(res.statusCode).toEqual(404);
    expect(body.error).toBeDefined();
});

test("/game/join return 409 if game is full", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;
    const code = body1.code;

    const game = lobbyService["gameManager"].get(code);
    for (let i = 0; i < MAX_PLAYERS; i++) {
        const player = createPlayer();
        game!.players.set(player.id, player);
    }

    const joinRequest: JoinRequest = { playerName: "Kevin" };
    const res2 = await request.post(`/game/join/${code}`).send(joinRequest);
    const body2 = res2.body as ErrorResponse;

    expect(res2.status).toBe(409);
    expect(body2.error).toBeDefined();
    expect(body2.error).toContain("full");
});

test("/game/join return 409 if player name is already taken within game", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;
    const code = body1.code;

    const game = lobbyService["gameManager"].get(code);
    const player = createPlayer();
    game!.players.set(player.id, player);

    const joinRequest: JoinRequest = { playerName: player.name };
    const res2 = await request.post(`/game/join/${code}`).send(joinRequest);
    const body2 = res2.body as ErrorResponse;

    expect(res2.status).toBe(409);
    expect(body2.error).toBeDefined();
});

// Validation
test("/game/join/:code return 400 if body is empty", async () => {
    const res1 = await request.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await request.post(`/game/join/${code}`).send();

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});

test("/game/join/:code return 400 if playerName is empty string", async () => {
    const res1 = await request.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await request.post(`/game/join/${code}`).send({ playerName: "" });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});

test("/game/join/:code return 400 if playerName is too long", async () => {
    const res1 = await request.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await request
        .post(`/game/join/${code}`)
        .send({ playerName: "TooLongPlayerNameWithMoreThan20Characters" });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});

test("/game/join/:code return 400 if playerName is not a string", async () => {
    const res1 = await request.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    const res2 = await request.post(`/game/join/${code}`).send({ playerName: 123 });

    expect(res2.status).toBe(400);
    expect(res2.body.error).toBeDefined();
});
