import type { Difficulty, Question } from "../question.js";

/**
 * Request body for the admin `/login` endpoint.
 */
export interface LoginRequest {
    username: string;
    password: string;
}

/**
 * Response body for fetching all questions in the admin panel.
 */
export interface QuestionsResponse {
    questions: Question[];
}

/**
 * Request body for creating a new question.
 */
export interface QuestionRequest {
    text: string;
    answer: number;
    difficulty: Difficulty;
}

/**
 * Response body containing a single question.
 */
export interface QuestionResponse {
    question: Question;
}

/**
 * Request body for partially updating a question.
 */
export interface UpdateQuestionRequest extends Partial<QuestionRequest> {}
