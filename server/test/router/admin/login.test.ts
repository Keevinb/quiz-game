import { expect, test } from "vitest";
import SuperTest from "supertest";

import { app } from "@src/start.js";

const request = SuperTest(app);

const correctUsername = process.env.ADMIN_USERNAME;
const correctPassword = process.env.ADMIN_PASSWORD;

// Happy Paths
test("/admin/login returns 204 on correct login", async () => {
    const res = await request
        .post("/admin/login")
        .send({ username: correctUsername, password: correctPassword });

    expect(res.status).toBe(204);
});

// Error Paths
test("/admin/login returns 401 if username is incorrect", async () => {
    const res = await request
        .post("/admin/login")
        .send({ username: "incorrectUsername", password: correctPassword });

    expect(res.status).toBe(401);
});

test("/admin/login returns 401 if password is incorrect", async () => {
    const res = await request
        .post("/admin/login")
        .send({ username: correctUsername, password: "incorrectPassword" });

    expect(res.status).toBe(401);
});

// Validation
test("/admin/login returns 400 if username is missing", async () => {
    const res = await request.post("/admin/login").send({ password: correctPassword });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("/admin/login returns 400 if password is missing", async () => {
    const res = await request.post("/admin/login").send({ username: correctUsername });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("/admin/login returns 400 if body is empty", async () => {
    const res = await request.post("/admin/login").send();

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("/admin/login returns 400 if username is not a string", async () => {
    const res = await request
        .post("/admin/login")
        .send({ username: 123, password: correctPassword });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("/admin/login returns 400 if password is not a string", async () => {
    const res = await request
        .post("/admin/login")
        .send({ username: correctUsername, password: 123 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("/admin/login returns 400 if username is empty string", async () => {
    const res = await request
        .post("/admin/login")
        .send({ username: "", password: correctPassword });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});

test("/admin/login returns 400 if password is empty string", async () => {
    const res = await request
        .post("/admin/login")
        .send({ username: correctUsername, password: "" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
});
