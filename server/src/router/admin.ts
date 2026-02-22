import express, { type Request, type Response } from "express";
import asyncHandler from "express-async-handler";

import type { ErrorResponse } from "../../../shared/game/api.js";
import type { IQuestionService } from "../service/questionInterface.js";
import type {
    QuestionRequest,
    QuestionResponse,
    QuestionsResponse,
} from "../../../shared/admin/api.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

let questionService: IQuestionService;

export function initAdminRouter(question: IQuestionService) {
    questionService = question;
}

export const adminRouter = express.Router();

// TODO: store admin bool in session from login endpoint

adminRouter.get(
    "/question",
    requireAdmin,
    asyncHandler(async (_req: Request, res: Response<QuestionsResponse | ErrorResponse>) => {
        const questions = await questionService.getAllQuestions();

        res.status(200).send({ questions });
    }),
);

adminRouter.put(
    "/question",
    requireAdmin,
    asyncHandler(
        async (
            req: Request<never, never, QuestionRequest>,
            res: Response<QuestionResponse | ErrorResponse>,
        ) => {
            const text = req.body.text;
            const answer = req.body.answer;
            const difficulty = req.body.difficulty;

            const question = await questionService.addQuestion(text, answer, difficulty);

            res.status(200).send({ question });
        },
    ),
);
