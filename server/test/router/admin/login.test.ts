import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";

const request = SuperTest(app);

// Happy Paths
test("/admin/login returns 204 on correct login", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    const res = await request.post("/admin/login").send({ username, password });

    expect(res.status).toBe(204);
});

// Error Paths
test("/admin/login returns 401 if username is incorrect", async () => {
    const username = "incorrectUsername";
    const password = process.env.ADMIN_PASSWORD;

    const res = await request.post("/admin/login").send({ username, password });

    expect(res.status).toBe(401);
});

test("/admin/login returns 401 if password is incorrect", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = "incorrectPassword";

    const res = await request.post("/admin/login").send({ username, password });

    expect(res.status).toBe(401);
});
