import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app, lobbyService } from "../../../src/start";
import { CreateResponse } from "../../../../shared/game/api";

const request = SuperTest(app);

// Happy Paths
test("/game/create correctly creates a new game and returns code and hostId", async () => {
    const res = await request.post("/game/create").send();
    const body = res.body as CreateResponse;
    const code = body.code;
    const hostId = body.hostId;

    expect(code).toBeDefined();

    const game = lobbyService["gameManager"].get(code);

    expect(game).toBeDefined();
    expect(game!.code).toBe(code);
    expect(game!.hostId).toBe(hostId);
});
