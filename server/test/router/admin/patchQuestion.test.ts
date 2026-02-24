import { expect, test } from "vitest";

import { app } from "@src/start.js";
import supertest from "supertest";
import type { QuestionRequest, QuestionResponse, QuestionsResponse } from "@shared/admin/api.js";
import { Difficulty } from "@shared/question.js";

// Happy Paths
test("PATCH /admin/question/:id returns 200 with updated question if user is logged in as admin", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get existing question
    const res1 = await adminAgent.get("/admin/question").send();
    const existingQuestion = (res1.body as QuestionsResponse).questions[0]!;

    const questionRequest: QuestionRequest = {
        text: "new question?",
        answer: 43,
        difficulty: Difficulty.Medium,
    };

    // patch question
    const res2 = await adminAgent
        .patch(`/admin/question/${existingQuestion.id}`)
        .send(questionRequest);

    const updatedQuestion = (res2.body as QuestionResponse).question;

    expect(res2.status).toBe(200);
    expect(updatedQuestion).toBeDefined();
    expect(updatedQuestion.text).toBe(questionRequest.text);
    expect(updatedQuestion.answer).toBe(questionRequest.answer);
    expect(updatedQuestion.difficulty).toBe(questionRequest.difficulty);
});

// Error Paths
test("PATCH /admin/question/:id returns 401 if user isn't logged in as admin", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get existing question
    const res1 = await adminAgent.get("/admin/question").send();
    const existingQuestion = (res1.body as QuestionsResponse).questions[0]!;

    const questionRequest: QuestionRequest = {
        text: "new question?",
        answer: 43,
        difficulty: Difficulty.Medium,
    };

    // patch question with not admin agent
    const notAdminAgent = supertest.agent(app);
    const res2 = await notAdminAgent
        .patch(`/admin/question/${existingQuestion.id}`)
        .send(questionRequest);

    expect(res2.status).toBe(401);
});

test("PATCH /admin/question/:id returns 400 if id is not a number", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // patch question where id isn't a number
    const notANumber = "notANumber";
    const questionRequest: QuestionRequest = {
        text: "new question?",
        answer: 43,
        difficulty: Difficulty.Medium,
    };

    const res2 = await adminAgent.patch(`/admin/question/${notANumber}`).send(questionRequest);

    expect(res2.status).toBe(400);
});

test("PATCH /admin/question/:id returns 404 if question id can't be found", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // patch question where id doesn't exist
    const nonExistingId = 999999999;
    const questionRequest: QuestionRequest = {
        text: "new question?",
        answer: 43,
        difficulty: Difficulty.Medium,
    };

    const res2 = await adminAgent.patch(`/admin/question/${nonExistingId}`).send(questionRequest);

    expect(res2.status).toBe(404);
});
