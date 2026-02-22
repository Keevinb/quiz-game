import { sequelize } from "../db/conn.js";
import { QuestionModel } from "../db/questions.db.js";
import type { Difficulty, Question } from "../../../shared/question.js";
import type { IQuestionService } from "./questionInterface.js";

export class QuestionService implements IQuestionService {
    async getAllQuestions(): Promise<Question[]> {
        return QuestionModel.findAll();
    }
    async getNQuestions(n: number): Promise<Question[]> {
        return QuestionModel.findAll({
            order: sequelize.random(),
            limit: n,
        });
    }
    async getNDifficultyQuestions(n: number, difficulty: Difficulty): Promise<Question[]> {
        return QuestionModel.findAll({
            order: sequelize.random(),
            limit: n,
            where: {
                difficulty: difficulty,
            },
        });
    }
    async addQuestion(text: string, answer: number, difficulty: Difficulty): Promise<Question> {
        return QuestionModel.create({
            text: text,
            answer: answer,
            difficulty: difficulty,
        });
    }
}
