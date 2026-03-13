import express, { type Request, type Response } from "express";
import type { AdminService } from "@src/service/admin.js";
import asyncHandler from "express-async-handler";

import type { ErrorResponse } from "@shared/game/api.js";
import type { IQuestionService } from "@src/service/questionInterface.js";
import type {
    LoginRequest,
    QuestionRequest,
    QuestionResponse,
    QuestionsResponse,
    UpdateQuestionRequest,
} from "@shared/admin/api.js";
import { requireAdmin } from "@src/middleware/requireAdmin.js";
import { HttpError } from "./httpError.js";
import { validateBody } from "@src/middleware/validate.js";
import {
    LoginRequestSchema,
    QuestionRequestSchema,
    UpdateQuestionRequestSchema,
} from "@src/schemas/admin.js";

let adminService: AdminService;
let questionService: IQuestionService;

/** Initializes the admin router with its required services. */
export function initAdminRouter(admin: AdminService, question: IQuestionService) {
    adminService = admin;
    questionService = question;
}

/**
 * Express router exposing all admin-only endpoints.
 */
export const adminRouter = express.Router();

/**
 * @route   POST /login
 * @desc    Authenticate admin and initialize session
 * @body    {LoginRequest} username: string, password: string
 * @res     {204} Success
 * @res     {400} Validation Error
 * @res     {401} Invalid credentials
 */
adminRouter.post(
    "/login",
    validateBody(LoginRequestSchema),
    asyncHandler(async (req: Request<never, never, LoginRequest>, res: Response<ErrorResponse>) => {
        const { username, password } = req.body;

        await adminService.login(username, password);
        req.session.admin = true;

        res.status(204).send();
    }),
);

/**
 * @route   GET /is-logged-in
 * @desc    Check if the current requester has an active admin session
 * @res     {200} boolean
 */
adminRouter.get(
    "/is-logged-in",
    asyncHandler(async (req: Request, res: Response) => {
        res.status(200).send(req.session.admin === true);
    }),
);

/**
 * @route   POST /verify
 * @desc    Middleware-protected verification check
 * @access  Admin Only
 * @res     {204} Success
 * @res     {401} Unauthorized
 */
adminRouter.post(
    "/verify",
    requireAdmin,
    asyncHandler(async (_req: Request, res: Response) => {
        res.status(204).send();
    }),
);

/**
 * @route   POST /logout
 * @desc    Destroy admin session
 * @access  Admin Only
 * @res     {204} Success
 * @res     {401} Unauthorized
 */
adminRouter.post(
    "/logout",
    requireAdmin,
    asyncHandler(async (req: Request, res: Response) => {
        req.session.admin = false;
        res.status(204).send();
    }),
);

/**
 * @route   GET /question
 * @desc    Retrieve all questions
 * @access  Admin Only
 * @res     {200} QuestionsResponse (questions: Question[])
 * @res     {401} Unauthorized
 */
adminRouter.get(
    "/question",
    requireAdmin,
    asyncHandler(async (_req: Request, res: Response<QuestionsResponse | ErrorResponse>) => {
        const questions = await questionService.getAllQuestions();

        res.status(200).send({ questions });
    }),
);

/**
 * @route   POST /question
 * @desc    Create a new question
 * @access  Admin Only
 * @body    {QuestionRequest} text: string, answer: number, difficulty: string
 * @res     {201} QuestionResponse (id: number, text: string, answer: number, difficulty: string)
 * @res     {400} Validation Error, Invalid question difficulty, answer or text
 * @res     {401} Unauthorized
 */
adminRouter.post(
    "/question",
    requireAdmin,
    validateBody(QuestionRequestSchema),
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

/**
 * @route   PATCH /question/:id
 * @desc    Update an existing question by ID
 * @access  Admin Only
 * @params  id: number
 * @body    {UpdateQuestionRequest} (text: string, answer: number, difficulty: string)
 * @res     {200} QuestionResponse (id: number, text: string, answer: number, difficulty: string)
 * @res     {400} Validation Error, Invalid ID, Invalid question difficulty, answer or text
 * @res     {401} Unauthorized
 * @res     {404} Question not found
 */
adminRouter.patch(
    "/question/:id",
    requireAdmin,
    validateBody(UpdateQuestionRequestSchema),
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

/**
 * @route   DELETE /question/:id
 * @desc    Remove a question by ID
 * @access  Admin Only
 * @params  id: number
 * @res     {204} Success
 * @res     {400} Invalid ID format, Validation Error
 * @res     {401} Unauthorized
 */
adminRouter.delete(
    "/question/:id",
    requireAdmin,
    asyncHandler(async (req: Request<{ id: string }>, res: Response<ErrorResponse>) => {
        const id = parseId(req.params.id);

        await questionService.deleteQuestion(id);
        res.status(204).send();
    }),
);

function parseId(id: string): number {
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) throw new HttpError("Invalid question id", 400);
    return parsedId;
}
