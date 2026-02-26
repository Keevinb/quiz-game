import { Difficulty } from "@shared/question.js";
import { z } from "zod";

export const LoginRequestSchema = z.object({
    username: z.string().min(1).max(50),
    password: z.string().min(1).max(50),
});

export const QuestionRequestSchema = z.object({
    text: z.string().trim().min(5),
    answer: z.int().min(0).max(100),
    difficulty: z.enum(Difficulty),
});

export const UpdateQuestionRequestSchema = QuestionRequestSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required",
);
