import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";
import supertest from "supertest";
import type { QuestionRequest, QuestionResponse } from "@shared/admin/api.js";
import { Difficulty } from "@shared/question.js";

const username = process.env.ADMIN_USERNAME;
const password = process.env.ADMIN_PASSWORD;

// Happy Paths
test("POST /admin/question returns 201 with created question if user is logged in as admin", async () => {
    // login with admin agent setting admin = true in server session
    const adminAgent = supertest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    const questionRequest: QuestionRequest = {
        text: "new question?",
        answer: 43,
        difficulty: Difficulty.Medium,
    };

    // post question
    const res2 = await adminAgent.post("/admin/question").send(questionRequest);
    const question = (res2.body as QuestionResponse).question;

    expect(res2.status).toBe(201);
    expect(question).toBeDefined();
    expect(question.text).toBe(questionRequest.text);
    expect(question.answer).toBe(questionRequest.answer);
    expect(question.difficulty).toBe(questionRequest.difficulty);
});

// Error Paths
test("POST /admin/question returns 401 if user isn't logged in as admin", async () => {
    const request = SuperTest(app);

    const questionRequest: QuestionRequest = {
        text: "new question?",
        answer: 43,
        difficulty: Difficulty.Medium,
    };
    const res = await request.post("/admin/question").send(questionRequest);

    expect(res.status).toBe(401);
});

// Validation
test("POST /admin/question returns 400 if text is missing", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    const res = await adminAgent.post("/admin/question").send({
        answer: 43,
        difficulty: Difficulty.Medium,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("POST /admin/question returns 400 if text is too short", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    const res = await adminAgent.post("/admin/question").send({
        text: "?",
        answer: 43,
        difficulty: Difficulty.Medium,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("POST /admin/question returns 400 if answer is not an integer", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    const res = await adminAgent.post("/admin/question").send({
        text: "valid question?",
        answer: 4.3,
        difficulty: Difficulty.Medium,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("POST /admin/question returns 400 if answer is out of range", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    const res = await adminAgent.post("/admin/question").send({
        text: "valid question?",
        answer: 101,
        difficulty: Difficulty.Medium,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("POST /admin/question returns 400 if difficulty is invalid", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    const res = await adminAgent.post("/admin/question").send({
        text: "valid question?",
        answer: 43,
        difficulty: "invalid",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("POST /admin/question returns 400 if body is empty", async () => {
    const adminAgent = SuperTest.agent(app);
    await adminAgent.post("/admin/login").send({ username, password });

    const res = await adminAgent.post("/admin/question").send();

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});
