import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";
import supertest from "supertest";

// Happy Paths
test("/admin/logout returns 204 if user is logged in as admin", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // verify logged in
    const res2 = await adminAgent.post("/admin/verify").send();
    expect(res2.status).toBe(204);

    // logout
    const res3 = await adminAgent.post("/admin/logout").send();
    expect(res3.status).toBe(204);

    // verify logged out
    const res4 = await adminAgent.post("/admin/verify").send();
    expect(res4.status).toBe(401);
});

// Error Paths
test("/admin/logout returns 401 if user isn't logged in as admin", async () => {
    const request = SuperTest(app);

    const res = await request.post("/admin/logout").send();

    expect(res.status).toBe(401);
});
