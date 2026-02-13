import { expect, test, vi } from "vitest";
import SuperTest from "supertest";

import { app, gameService, lobbyService } from "../../../src/start";
import { ErrorResponse, CreateResponse } from "../../../../shared/game/api";
import { GamePhase } from "../../../../shared/game/model";

// Happy Paths
test("/game/start correctly allows host to start game returns 204 and broadcasts game-started", async () => {
    const hostAgent = SuperTest.agent(app);

    const broadcastSpy = vi.spyOn(lobbyService["broadcaster"], "sendToRoom");

    // create game using host agent saving the hosts playerId in session
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // join game with player agent
    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    // start game using host agent which will using the hosts' saved playerId from session
    const res = await hostAgent.post(`/game/start/${code}`).send();

    expect(res.status).toBe(204);

    const game = gameService["gameManager"].get(code);

    expect(game).toBeDefined();

    const round = game!.modeState.rounds[game!.currentRoundIndex]!;

    expect(game!.phase).toBe(GamePhase.Playing);
    expect(game!.modeState.rounds.length).toBeGreaterThan(0);

    expect(broadcastSpy).toHaveBeenCalledTimes(2);
    expect(broadcastSpy).toHaveBeenCalledWith(
        code,
        "game-started",
        round.question.text,
        round.endsAt,
    );
});

// Error Paths
test("/game/start returns 404 if game doesn't exist", async () => {
    const hostAgent = SuperTest.agent(app);

    // create game using host agent saving the hosts playerId in session
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // join game with player agent
    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    // try starting game with hostAgent with wrong code
    const invalidCode = "1111";
    const res2 = await hostAgent.post(`/game/start/${invalidCode}`).send();

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/start returns 409 if game phase isn't lobby", async () => {
    const hostAgent = SuperTest.agent(app);

    // create game using host agent saving the hosts playerId in session
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // join game with player agent
    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${code}`).send({ playerName: "Kevin" });

    const game = gameService["gameManager"].get(code);

    expect(game).toBeDefined();

    // change game phase to Playing and try to start game
    game!.phase = GamePhase.Playing;
    const playingRes = await hostAgent.post(`/game/start/${code}`).send();

    expect(playingRes.status).toBe(400);
    expect((playingRes.body as ErrorResponse).error).toBeDefined();

    // change game phase to RoundResult and try to start game
    game!.phase = GamePhase.RoundResult;
    const resultRes = await hostAgent.post(`/game/start/${code}`).send();

    expect(resultRes.status).toBe(400);
    expect((resultRes.body as ErrorResponse).error).toBeDefined();

    // change game phase to Finished and try to start game
    game!.phase = GamePhase.Finished;
    const finishedRes = await hostAgent.post(`/game/start/${code}`).send();

    expect(finishedRes.status).toBe(400);
    expect((finishedRes.body as ErrorResponse).error).toBeDefined();
});

test("/game/start returns 400 if game doesn't have any players", async () => {
    const hostAgent = SuperTest.agent(app);

    // create game using host agent saving the hosts playerId in session
    const res1 = await hostAgent.post("/game/create").send();
    const code = (res1.body as CreateResponse).code;

    // try to start without any players in game
    const res = await hostAgent.post(`/game/start/${code}`).send();

    expect(res.status).toBe(400);
    expect((res.body as ErrorResponse).error).toBeDefined();
});
