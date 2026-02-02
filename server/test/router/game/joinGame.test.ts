import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "../../../src/start";
import { ClientGameState } from "../../../src/model/game";

const request = SuperTest(app);

test("End-to-end test", async () => {
    const res1 = await request.post("/game/create").send();
    expect(res1.statusCode).toEqual(201);
    expect(res1.body.code).toBeTypeOf("string");
    expect(res1.body.code).toHaveLength(6);

    const code = res1.body.code
    const res2 = await request.post(`/game/join/${code}`).send({playerName: "Kevin"});
    expect(res2.statusCode).toEqual(200);
    const state: ClientGameState = res2.body.state
    expect(state.code === code).toBeTruthy()
    expect(state.players.some(p => p.name === "Kevin")).toBeTruthy()
});