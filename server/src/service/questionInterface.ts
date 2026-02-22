import type { Difficulty, Question } from "../../../shared/question.js";

export interface IQuestionService {
    // Returns a list of all questions
    getAllQuestions(): Promise<Question[]>;
    // Return a list of N randomly selected questions(?)
    getNQuestions(n: number): Promise<Question[]>;
    // Return a list of randmly selected questions with a certain difficulty
    getNDifficultyQuestions(n: number, difficulty: Difficulty): Promise<Question[]>;
    // Adds a new question to the database. Returns the new instance
    addQuestion(text: string, answer: number, difficulty: Difficulty): Promise<Question>;
    updateQuestion(id: number, updates: Partial<Omit<Question, "id">>): Promise<Question>;
    deleteQuestion(id: number): Promise<void>;
}
