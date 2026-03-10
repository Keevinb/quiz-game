import SuperTest from "supertest";
import { expect, test } from "vitest";
import { app } from "@src/start.js";
import type { LoginRequest } from "@shared/admin/api.js";

test("/admin/is-logged-in returns 200 with true when logged in", async () => {
    const agent = SuperTest.agent(app);

    await agent.post("/admin/login").send({
        username: process.env.ADMIN_USERNAME,
        password: process.env.ADMIN_PASSWORD,
    } as LoginRequest);

    const res = await agent.get("/admin/is-logged-in").send();

    expect(res.status).toBe(200);
    expect(res.body).toBe(true);
});

test("/admin/is-logged-in returns 200 with false when not logged in", async () => {
    const agent = SuperTest.agent(app);

    const res = await agent.get("/admin/is-logged-in").send();

    expect(res.status).toBe(200);
    expect(res.body).toBe(false);
});
