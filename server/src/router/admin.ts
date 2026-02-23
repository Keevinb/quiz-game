import express, { type Request, type Response } from "express";
import type { AdminService } from "../service/admin.js";
import asyncHandler from "express-async-handler";

import type { ErrorResponse } from "../../../shared/game/api.js";
import type { IQuestionService } from "../service/questionInterface.js";
import type {
    QuestionRequest,
    QuestionResponse,
    QuestionsResponse,
    UpdateQuestionRequest,
} from "../../../shared/admin/api.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { HttpError } from "./httpError.js";

let adminService: AdminService;
let questionService: IQuestionService;
export function initAdminRouter(admin: AdminService, question: IQuestionService) {
    adminService = admin;
    questionService = question;
}

export const adminRouter = express.Router();

// TODO: implement correct request and response interfaces
adminRouter.post(
    "/login",
    asyncHandler(
        async (
            req: Request<object, never, { username: string; password: string }>,
            res: Response,
        ) => {
            const { username, password } = req.body;
            await adminService.login(username, password);
            req.session.admin = true;
            res.status(200).send();
        },
    ),
);

//TODO: implement correct request and response interfaces
adminRouter.post(
    "/verify",
    requireAdmin,
    asyncHandler(async (_req: Request, res: Response) => {
        res.status(200).send();
    }),
);

adminRouter.post(
    "/logout",
    asyncHandler(async (_req: Request, res: Response) => {
        res.status(200).send();
    }),
);

// TODO: store admin bool in session from login endpoint

adminRouter.get(
    "/question",
    requireAdmin,
    asyncHandler(async (_req: Request, res: Response<QuestionsResponse | ErrorResponse>) => {
        const questions = await questionService.getAllQuestions();

        res.status(200).send({ questions });
    }),
);

adminRouter.post(
    "/question",
    requireAdmin,
    asyncHandler(
        async (
            req: Request<never, never, QuestionRequest>,
            res: Response<QuestionResponse | ErrorResponse>,
        ) => {
            const { text, answer, difficulty } = req.body;

            const question = await questionService.addQuestion(text, answer, difficulty);
            res.status(201).send({ question });
        },
    ),
);

adminRouter.patch(
    "/question/:id",
    requireAdmin,
    asyncHandler(
        async (
            req: Request<{ id: string }, never, UpdateQuestionRequest>,
            res: Response<QuestionResponse | ErrorResponse>,
        ) => {
            const id = parseId(req.params.id);

            const question = await questionService.updateQuestion(id, req.body);
            res.status(200).send({ question });
        },
    ),
);

adminRouter.delete(
    "/question/:id",
    requireAdmin,
    asyncHandler(
        async (req: Request<{ id: string }, never, never>, res: Response<ErrorResponse>) => {
            const id = parseId(req.params.id);

            await questionService.deleteQuestion(id);
            res.status(204).send();
        },
    ),
);

function parseId(id: string): number {
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) throw new HttpError("Invalid question id", 400);
    return parsedId;
}
