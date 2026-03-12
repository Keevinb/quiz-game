import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";
import supertest from "supertest";
import type { QuestionsResponse } from "@shared/admin/api.js";

// Happy Paths
test("GET /admin/question returns 200 with all questions if user is logged in as admin", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get questions
    const res2 = await adminAgent.get("/admin/question").send();
    const questions = (res2.body as QuestionsResponse).questions;

    expect(res2.status).toBe(200);
    expect(questions).toBeDefined();
    expect(questions.length).toBeGreaterThan(50);
});

// Error Paths
test("GET /admin/question returns 401 if user isn't logged in as admin", async () => {
    const request = SuperTest(app);

    const res = await request.get("/admin/question").send();

    expect(res.status).toBe(401);
});
