import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";
import type { QuestionRequest, QuestionResponse, QuestionsResponse } from "@shared/admin/api.js";
import { Difficulty } from "@shared/question.js";

const username = process.env.ADMIN_USERNAME;
const password = process.env.ADMIN_PASSWORD;

// Happy Paths
test("PATCH /admin/question/:id returns 200 with updated question if user is logged in as admin", async () => {
    // login with admin agent setting admin = true in server session
    const adminAgent = SuperTest.agent(app);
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

test("PATCH /admin/question/:id updating only one field of question returns 200", async () => {
    // login with admin agent setting admin = true in server session
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get existing question
    const res1 = await adminAgent.get("/admin/question").send();
    const existingQuestion = (res1.body as QuestionsResponse).questions[0]!;

    const questionRequest: Partial<QuestionRequest> = {
        text: "new question?",
    };

    // patch question
    const res2 = await adminAgent
        .patch(`/admin/question/${existingQuestion.id}`)
        .send(questionRequest);

    const updatedQuestion = (res2.body as QuestionResponse).question;

    expect(res2.status).toBe(200);
    expect(updatedQuestion).toBeDefined();
    expect(updatedQuestion.text).toBe(questionRequest.text);
});

// Error Paths
test("PATCH /admin/question/:id returns 401 if user isn't logged in as admin", async () => {
    // login with admin agent setting admin = true in server session
    const adminAgent = SuperTest.agent(app);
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
    const notAdminAgent = SuperTest.agent(app);
    const res2 = await notAdminAgent
        .patch(`/admin/question/${existingQuestion.id}`)
        .send(questionRequest);

    expect(res2.status).toBe(401);
});

test("PATCH /admin/question/:id returns 400 if id is not a number", async () => {
    // login with admin agent setting admin = true in server session
    const adminAgent = SuperTest.agent(app);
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
    // login with admin agent setting admin = true in server session
    const adminAgent = SuperTest.agent(app);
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

// Validation
test("PATCH /admin/question/:id returns 400 if text is too short", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get question
    const res1 = await adminAgent.get("/admin/question").send();
    const question = (res1.body as QuestionsResponse).questions[0]!;

    // try to update question
    const res = await adminAgent.patch(`/admin/question/${question.id}`).send({
        text: "?",
        answer: 43,
        difficulty: Difficulty.Medium,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("PATCH /admin/question/:id returns 400 if answer is not an integer", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get question
    const res1 = await adminAgent.get("/admin/question").send();
    const question = (res1.body as QuestionsResponse).questions[0]!;

    // try to update question
    const res = await adminAgent.patch(`/admin/question/${question.id}`).send({
        text: "valid question?",
        answer: 4.3,
        difficulty: Difficulty.Medium,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("PATCH /admin/question/:id returns 400 if answer is out of range", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get question
    const res1 = await adminAgent.get("/admin/question").send();
    const question = (res1.body as QuestionsResponse).questions[0]!;

    // try to update question
    const res = await adminAgent.patch(`/admin/question/${question.id}`).send({
        text: "valid question?",
        answer: 101,
        difficulty: Difficulty.Medium,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("PATCH /admin/question/:id returns 400 if difficulty is invalid", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get question
    const res1 = await adminAgent.get("/admin/question").send();
    const question = (res1.body as QuestionsResponse).questions[0]!;

    // try to update question
    const res = await adminAgent.patch(`/admin/question/${question.id}`).send({
        text: "valid question?",
        answer: 43,
        difficulty: "invalid",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("PATCH /admin/question/:id returns 400 if body is empty", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    // get question
    const res1 = await adminAgent.get("/admin/question").send();
    const question = (res1.body as QuestionsResponse).questions[0]!;

    const res = await adminAgent.patch(`/admin/question/${question.id}`).send();

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});
