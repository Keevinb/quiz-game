import { beforeAll } from "vitest";
import { initDB } from "@src/db/conn.js";
import { seedDatabase } from "@src/db/seed.js";

beforeAll(async () => {
    console.log("beforeAll");
    await initDB();
    await seedDatabase();
});
