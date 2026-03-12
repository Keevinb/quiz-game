import type { Difficulty, Question } from "@shared/question.js";

/**
 * Service interface for quiz question persistence.
 */
export interface IQuestionService {
    getAllQuestions(): Promise<Question[]>;
    getNQuestions(n: number): Promise<Question[]>;
    getNDifficultyQuestions(n: number, difficulty: Difficulty): Promise<Question[]>;
    addQuestion(text: string, answer: number, difficulty: Difficulty): Promise<Question>;
    updateQuestion(id: number, updates: Partial<Omit<Question, "id">>): Promise<Question>;
    deleteQuestion(id: number): Promise<void>;
}
