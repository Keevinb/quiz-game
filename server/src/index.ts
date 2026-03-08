import { seedDatabase } from "./db/seed.js";
import { httpServer } from "./start.js";

if (process.env.NODE_ENV === "production") {
    await seedDatabase();
}

const PORT: number = process.env.PORT;
if (!PORT) {
    throw new Error("PORT environment variable is not defined");
}
httpServer.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});
