import { expect, test, vi } from "vitest";
import SuperTest from "supertest";

import { app, lobbyService } from "../../../src/start";
import { PlayerStatus } from "../../../../shared/game/model";
import {
    CreateResponse,
    ErrorResponse,
    JoinRequest,
    JoinResponse,
} from "../../../../shared/game/api";
import { MAX_PLAYERS } from "../../../../shared/constants";
import { createPlayer, createQuizGame } from "../../setup/factories";

const request = SuperTest(app);

// Happy Paths
test("/game/join correctly allows player to join game", async () => {
    const game = createQuizGame();
    lobbyService["gameManager"].create(game.code, game);

    const broadcastSpy = vi.spyOn(lobbyService["broadcaster"], "sendToRoom");

    const joinRequest: JoinRequest = { playerName: "Kevin" };
    const res2 = await request.post(`/game/join/${game.code}`).send(joinRequest);

    const body2 = res2.body as JoinResponse;
    const playerId = body2.playerId;
    const clientState = body2.clientState;

    expect(res2.statusCode).toEqual(200);
    expect(clientState.code).toBe(game.code);
    expect(clientState.players.find((p) => p.id === playerId)).toStrictEqual({
        id: playerId,
        name: joinRequest.playerName,
        score: 0,
        status: PlayerStatus.Lobby,
    });

    expect(game).toBeDefined();
    expect(game!.players.get(playerId)).toStrictEqual({
        id: playerId,
        name: "Kevin",
        score: 0,
        status: PlayerStatus.Lobby,
    });

    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(game.code, "player-joined", {
        id: playerId,
        name: "Kevin",
        score: 0,
        status: PlayerStatus.Lobby,
    });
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
