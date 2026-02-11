import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app, lobbyService } from "../../../src/start";
import { CreateResponse } from "../../../../shared/game/api";

const request = SuperTest(app);

// Happy Paths
test("Endpoint correctly allows player to join game", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;
    const code = body1.code;
    const hostId = body1.hostId;

    expect(code).toBeDefined();

    const game = lobbyService["gameManager"].get(code);

    expect(game).toBeDefined();
    expect(game!.code).toBe(code);
    expect(game!.hostId).toBe(hostId);
});
