import { Difficulty } from "../../../shared/question.js";
import { sequelize } from "./conn.js";
import { QuestionModel } from "./questions.db.js";
import questions from "./questions.json" with { type: "json" };

export const seedDatabase = async () => {
    try {
        //Clear existing questions.
        await sequelize.sync({ force: true });
        console.log("Cleared old questions.");

        // Insert new questions
        const formattedQuestions = questions.map((q) => ({
            ...q,
            difficulty: q.difficulty as Difficulty,
        }));

        await QuestionModel.bulkCreate(formattedQuestions);
        console.log(`Successfully seeded ${formattedQuestions.length} questions!`);
    } catch (error) {
        console.error("Error seeding database:", error);
    }
};

seedDatabase();
