import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "../../../src/start";
import { CODE_LENGTH } from "../../../../shared/constants";
import { ClientGameState } from "../../../../shared/game/model";

const request = SuperTest(app);

test("End-to-end test", async () => {
    const res1 = await request.post("/game/create").send();
    expect(res1.statusCode).toEqual(201);
    expect(res1.body.code).toBeTypeOf("string");
    expect(res1.body.code).toHaveLength(CODE_LENGTH);

    const code = res1.body.code;
    const res2 = await request.post(`/game/join/${code}`).send({ playerName: "Kevin" });
    expect(res2.statusCode).toEqual(200);
    const clientState: ClientGameState = res2.body.clientState;
    expect(clientState.code === code).toBeTruthy();
    expect(clientState.players.some((p) => p.name === "Kevin")).toBeTruthy();
});

test("Game not found", async () => {
    const res2 = await request.post(`/game/join/1234`).send({ playerName: "Kevin" });
    expect(res2.statusCode).toEqual(404);
});
