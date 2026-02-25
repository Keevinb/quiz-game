import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
    plugins: [tsconfigPaths()],
    test: {
        // Global setup is run in separate process from test workers
        // globalSetup: 'test/globalSetup.ts'

        // Setup files are run in test worker process (one per test file)
        setupFiles: "test/setup/setupDatabase.ts",
    },
});
