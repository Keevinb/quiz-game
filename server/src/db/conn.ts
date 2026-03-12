import { configDotenv } from "dotenv";
import { Sequelize } from "sequelize";

configDotenv();
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not defined");
}
//export const sequelize = new Sequelize(databaseUrl);

export let sequelize: Sequelize;
if (process.env.NODE_ENV === "test") {
    sequelize = new Sequelize({
        dialect: "sqlite",
        storage: ":memory:",
        logging: false,
    });
    console.log("test mode");
} else {
    sequelize = new Sequelize(databaseUrl, { logging: false });
}

/** Syncs the database schema with the models (creates/alters tables). */
export async function initDB() {
    await sequelize.sync({ alter: true, force: false });
}
