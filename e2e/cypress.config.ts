import { defineConfig } from "cypress";
import fs from "fs";

export default defineConfig({
    allowCypressEnv: true,
    viewportWidth: 1280,
    viewportHeight: 900,
    e2e: {
        baseUrl: "http://localhost:5173",

        setupNodeEvents(_on, config) {
            const envFile = process.env.CYPRESS_ENV || "dev";
            if (envFile === "live") {
                const liveEnv = JSON.parse(fs.readFileSync("cypress.env.live.json", "utf-8"));
                config.env = { ...config.env, ...liveEnv };
                config.baseUrl = "http://dat076.cse.chalmers.se:5025";
            }
            return config;
        },
    },
});
