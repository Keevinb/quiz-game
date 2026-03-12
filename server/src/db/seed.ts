import bcrypt from "bcryptjs";
import { Difficulty } from "@shared/question.js";
import { AdminModel } from "./admin.db.js";
import { QuestionModel } from "./questions.db.js";
import questions from "./questions.json" with { type: "json" };

/**
 * Clears and repopulates the database with default questions and admin.
 */
export const seedDatabase = async () => {
    if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
        throw new Error("ADMIN_USERNAME and/or ADMIN_PASSWORD env variables are undefined");
    }

    try {
        await QuestionModel.sync();
        await AdminModel.sync();

        // clear existing data
        await QuestionModel.truncate({ restartIdentity: true });
        await AdminModel.truncate({ restartIdentity: true });
        console.log("Cleared old questions.");

        // insert new questions
        const formattedQuestions = questions.map((q) => ({
            ...q,
            difficulty: q.difficulty as Difficulty,
        }));

        await QuestionModel.bulkCreate(formattedQuestions);
        console.log(`Successfully seeded ${formattedQuestions.length} questions!`);

        // insert admin name/pw
        await AdminModel.create({
            username: process.env.ADMIN_USERNAME,
            password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
        });
        console.log("Successfully seeded admin!");
    } catch (error) {
        console.error("Error seeding database:", error);
    }
};
