import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "../../../src/start";
import { CreateResponse } from "../../../../shared/game/api";

const request = SuperTest(app);

// Happy Paths
test("/game/create correctly creates a new game and returns code and hostId", async () => {
    const res = await request.post("/game/create").send();
    const body = res.body as CreateResponse;

    expect(res.status).toBe(201);
    expect(body.code).toBeDefined();
    expect(body.hostId).toBeDefined();
});
