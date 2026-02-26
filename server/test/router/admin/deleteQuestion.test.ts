import { expect, test } from "vitest";

import { app } from "@src/start.js";
import supertest from "supertest";
import type { QuestionsResponse } from "@shared/admin/api.js";

// Happy Paths
test("DELETE /admin/question/:id returns 204 if user is logged in as admin", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get existing question
    const res1 = await adminAgent.get("/admin/question").send();
    const existingQuestion = (res1.body as QuestionsResponse).questions[0]!;

    // delete question
    const res2 = await adminAgent.delete(`/admin/question/${existingQuestion.id}`).send();
    expect(res2.status).toBe(204);

    // verify question doesn't exist anymore
    const res3 = await adminAgent.get("/admin/question").send();
    const allQuestions = (res3.body as QuestionsResponse).questions;

    expect(allQuestions.some((p) => p.id === existingQuestion.id)).toBeFalsy();
});

// Error Paths
test("DELETE /admin/question/:id returns 401 if user isn't logged in as admin", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get existing question
    const res1 = await adminAgent.get("/admin/question").send();
    const existingQuestion = (res1.body as QuestionsResponse).questions[0]!;

    // delete question with not admin agent
    const notAdminAgent = supertest.agent(app);
    const res2 = await notAdminAgent.delete(`/admin/question/${existingQuestion.id}`).send();

    expect(res2.status).toBe(401);
});

test("DELETE /admin/question/:id returns 400 if id is not a number", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // delete question where id isn't a number
    const notANumber = "notANumber";
    const res2 = await adminAgent.delete(`/admin/question/${notANumber}`).send();

    expect(res2.status).toBe(400);
});

test("DELETE /admin/question/:id returns 404 if question id can't be found", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // delete question where id doesn't exist
    const nonExistingId = 999999999;
    const res2 = await adminAgent.delete(`/admin/question/${nonExistingId}`).send();

    expect(res2.status).toBe(404);
});
