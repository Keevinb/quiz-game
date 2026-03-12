import { defineConfig } from "cypress";

export default defineConfig({
    allowCypressEnv: false,

    e2e: {
        baseUrl: "http://dat076.cse.chalmers.se:5025",
        setupNodeEvents(_on, _config) {
            // implement node event listeners here
        },
    },
});
