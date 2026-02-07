import express, { type Request, type Response } from "express";
import { GameService } from "../service/game.js";
import asyncHandler from "express-async-handler";

import type {
    CreateResponse,
    ErrorResponse,
    JoinRequest,
    JoinResponse,
    StartRequest,
} from "../../../shared/game/api.js";

let gameService: GameService;

export function initGameRouter(service: GameService) {
    gameService = service;
}

export const gameRouter = express.Router();

gameRouter.post(
    "/create",
    asyncHandler((_, res: Response<CreateResponse | ErrorResponse>) => {
        const [code, hostId] = gameService.createGame();
        res.status(201).send({ code, hostId });
    }),
);

gameRouter.post(
    "/join/:code",
    asyncHandler(
        (
            req: Request<{ code: string }, never, JoinRequest>,
            res: Response<JoinResponse | ErrorResponse>,
        ) => {
            const code = req.params.code;
            const name = req.body.playerName;

            const playerId = gameService.joinGame(code, name);
            const clientState = gameService.getClientState(code);

            res.status(200).send({ playerId, state: clientState });
        },
    ),
);

gameRouter.post(
    "/start/:code",
    asyncHandler(
        async (
            req: Request<{ code: string }, never, StartRequest>,
            res: Response<void | ErrorResponse>,
        ) => {
            const code = req.params.code;
            const settings = req.body.settings;
            await gameService.startGame(code, settings);
            res.status(200).send();
        },
    ),
);

// gameRouter.post(
//     "/settings",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement
//     }),
// );

// gameRouter.get(
//     "/state",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement
//     }),
// );

// gameRouter.post(
//     "/next-round",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement
//     }),
// );

// gameRouter.post(
//     "/submit-answer",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement
//     }),
// );

// gameRouter.post(
//     "/play-again",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement
//     }),
// );

// gameRouter.post(
//     "/host-presenter",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement
//     }),
// );

// gameRouter.post(
//     "/host-player",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement
//     }),
// );
