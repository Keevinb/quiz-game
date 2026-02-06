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
import type { Broadcaster } from "../realtime/broadcaster.js";

let gameService: GameService;

export function initGameRouter(broadcaster: Broadcaster) {
    gameService = new GameService(broadcaster);
}

export const gameRouter = express.Router();

gameRouter.post(
    "/create",
    asyncHandler(async (_, res: Response<CreateResponse | ErrorResponse>) => {
        const [code, hostId] = gameService.createGame();
        res.status(201).send({ code, hostId });
    }),
);

gameRouter.post(
    "/join/:code",
    asyncHandler(
        async (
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
/* 
gameRouter.post(
    "/settings",
    asyncHandler(async (req: Request, res: Response) => {
        //TODO: implement
    }),
);

gameRouter.get(
    "/state",
    asyncHandler(async (req: Request, res: Response) => {
        //TODO: implement
    }),
);

gameRouter.post(
    "/next-round",
    asyncHandler(async (req: Request, res: Response) => {
        //TODO: implement
    }),
);
 */
