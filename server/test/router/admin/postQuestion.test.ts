import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";
import supertest from "supertest";
import type { QuestionRequest, QuestionResponse } from "@shared/admin/api.js";
import { Difficulty } from "@shared/question.js";

// Happy Paths
test("POST /admin/question returns 201 with created question if user is logged in as admin", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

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
