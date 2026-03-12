import { sequelize } from "@src/db/conn.js";
import { QuestionModel } from "@src/db/questions.db.js";
import type { Difficulty, Question } from "@shared/question.js";
import type { IQuestionService } from "./questionInterface.js";
import { HttpError } from "@src/router/httpError.js";

/**
 * Database-backed implementation of quiz question persistence.
 */
export class QuestionService implements IQuestionService {
    /**
     * Fetches all questions from the database.
     * @returns Promise resolving to an array of all questions.
     */
    async getAllQuestions(): Promise<Question[]> {
        return QuestionModel.findAll();
    }

    /**
     * Fetches a random selection of n questions from the database.
     * @param n The number of questions to fetch.
     * @returns Promise resolving to an array of questions.
     */
    async getNQuestions(n: number): Promise<Question[]> {
        return QuestionModel.findAll({
            order: sequelize.random(),
            limit: n,
        });
    }

    /**
     * Fetches a random selection of n questions of a specific difficulty.
     * @param n The number of questions to fetch.
     * @param difficulty The difficulty of questions to fetch.
     * @returns Promise resolving to an array of questions.
     */
    async getNDifficultyQuestions(n: number, difficulty: Difficulty): Promise<Question[]> {
        return QuestionModel.findAll({
            order: sequelize.random(),
            limit: n,
            where: {
                difficulty: difficulty,
            },
        });
    }

    /**
     * Adds a new question to the database.
     * @param text The question text.
     * @param answer The answer to the question.
     * @param difficulty The difficulty of the question.
     * @returns Promise resolving to the created question.
     */
    async addQuestion(text: string, answer: number, difficulty: Difficulty): Promise<Question> {
        return QuestionModel.create({
            text: text,
            answer: answer,
            difficulty: difficulty,
        });
    }

    /**
     * Updates an existing question in the database.
     * @param id The ID of the question to update.
     * @param updates The fields to update.
     * @returns Promise resolving to the updated question.
     * @throws {HttpError} if the question does not exist.
     */
    async updateQuestion(id: number, updates: Partial<Omit<Question, "id">>): Promise<Question> {
        const question = await QuestionModel.findByPk(id);
        if (!question) throw new HttpError("Can't find question", 404);
        return question.update(updates);
    }

    /**
     * Deletes a question from the database.
     * @param id The ID of the question to delete.
     * @returns Promise that resolves when deletion is complete.
     * @throws {HttpError} if the question does not exist.
     */
    async deleteQuestion(id: number): Promise<void> {
        const question = await QuestionModel.findByPk(id);
        if (!question) throw new HttpError("Can't find question", 404);
        await question.destroy();
    }
}
