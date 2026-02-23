import type { Difficulty, Question } from "../question.js";

export interface LoginRequest {
    username: string;
    password: string;
}

export interface QuestionsResponse {
    questions: Question[];
}

export interface QuestionRequest {
    text: string;
    answer: number;
    difficulty: Difficulty;
}

export interface QuestionResponse {
    question: Question;
}

export interface UpdateQuestionRequest extends Partial<QuestionRequest> {}
