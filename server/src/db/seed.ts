import { Difficulty } from "../model/question.js";
import { QuestionModel } from "./questions.db.js";
import questions from "./questions.json" with { type: "json" };

const seedDatabase = async () => {
    try {
        //Clear existing questions (Optional - careful in production!)
        await QuestionModel.destroy({ where: {}, truncate: true });
        console.log("Cleared old questions.");

        // Insert new questions
        const formattedQuestions = questions.map((q) => ({
            ...q,
            difficulty: q.difficulty as Difficulty
        }))

        await QuestionModel.bulkCreate(formattedQuestions);
        console.log(`Successfully seeded ${formattedQuestions.length} questions!`);

    } catch (error) {
        console.error("Error seeding database:", error);
    }
};

seedDatabase();
