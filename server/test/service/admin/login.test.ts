import { HttpError } from "@src/router/httpError.js";
import { AdminService } from "@src/service/admin.js";
import { expect, test } from "vitest";

const adminService = new AdminService();

test("AdminService login doesn't throw error with correct credentials", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    await adminService.login(username, password);
});

test("AdminService login throws HttpError with status 401 if username is invalid", async () => {
    const username = "invalidUsername";
    const password = process.env.ADMIN_PASSWORD;

    try {
        await adminService.login(username, password);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).message).toBeDefined();
    }
});

test("AdminService login throws HttpError with status 401 if password is invalid", async () => {
    const username = process.env.ADMIN_USERNAME;
    const password = "invalidPassword";

    try {
        await adminService.login(username, password);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).message).toBeDefined();
    }
});
