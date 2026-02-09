import express, { type Request, type Response } from "express";
import { GameService } from "../service/game.js";
import { LobbyService } from "../service/lobby.js";
import asyncHandler from "express-async-handler";

import type {
    CreateResponse,
    ErrorResponse,
    JoinRequest,
    JoinResponse,
    SettingsRequest,
    StartRequest,
    StateRequest,
    StateResponse,
} from "../../../shared/game/api.js";

let lobbyService: LobbyService;
let gameService: GameService;

export function initGameRouter(lobby: LobbyService, game: GameService) {
    lobbyService = lobby;
    gameService = game;
}

export const gameRouter = express.Router();

gameRouter.post(
    "/create",
    asyncHandler((_, res: Response<CreateResponse | ErrorResponse>) => {
        const [code, hostId] = lobbyService.createGame();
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

            const { playerId, clientState } = lobbyService.joinGame(code, name);

            res.status(200).send({ playerId, clientState });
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
            await gameService.startGame(code);
            res.status(200).send();
        },
    ),
);

gameRouter.post(
    "/settings/:code",
    asyncHandler((req: Request<{ code: string }, never, SettingsRequest>, res: Response) => {
        const code = req.params.code;
        const hostId = req.body.hostId;
        const mode = req.body.mode;
        const settings = req.body.settings;
        lobbyService.updateSettings(code, hostId, mode, settings);
        res.status(200).send();
    }),
);

gameRouter.get(
    "/state/:code",
    asyncHandler(
        (
            req: Request<{ code: string }, never, StateRequest>,
            res: Response<StateResponse | ErrorResponse>,
        ) => {
            const code = req.params.code;
            const playerId = req.body.playerId;
            const state = gameService.getClientState(code, playerId);
            res.status(200).send({ state });
        },
    ),
);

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
//         //TODO: implement should use LobbyService since host can only swap in lobby
//     }),
// );

// gameRouter.post(
//     "/host-player",
//     asyncHandler((req: Request, res: Response) => {
//         //TODO: implement should use LobbyService since host can only swap in lobby
//     }),
// );
