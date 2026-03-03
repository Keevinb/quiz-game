import express, { type Request, type Response } from "express";
import { GameService } from "@src/service/game.js";
import { LobbyService } from "@src/service/lobby.js";
import asyncHandler from "express-async-handler";

import type {
    CreateResponse,
    ErrorResponse,
    HostPlayerRequest,
    JoinRequest,
    JoinResponse,
    RejoinResponse,
    SettingsRequest,
    StateResponse,
    SubmitRequest,
} from "@shared/game/api.js";
import { requirePlayer } from "@src/middleware/requirePlayer.js";
import { validateBody } from "@src/middleware/validate.js";
import {
    HostPlayerRequestSchema,
    JoinRequestSchema,
    SettingsRequestSchema,
    SubmitRequestSchema,
} from "@src/schemas/game.js";
import type { ClientGameState } from "@shared/game/model.js";

let lobbyService: LobbyService;
let gameService: GameService;

export function initGameRouter(lobby: LobbyService, game: GameService) {
    lobbyService = lobby;
    gameService = game;
}

export const gameRouter = express.Router();

gameRouter.post(
    "/create",
    asyncHandler((req: Request, res: Response<CreateResponse | ErrorResponse>) => {
        const [code, hostId] = lobbyService.createGame();

        req.session.playerId = hostId;

        res.status(201).send({ code, hostId });
    }),
);

gameRouter.post(
    "/join/:code",
    validateBody(JoinRequestSchema),
    asyncHandler(
        (
            req: Request<{ code: string }, never, JoinRequest>,
            res: Response<JoinResponse | ErrorResponse>,
        ) => {
            const code = req.params.code;
            const name = req.body.playerName;

            const { playerId, clientState } = lobbyService.joinGame(code, name);

            req.session.playerId = playerId;
            req.session.playName = name;

            res.status(200).send({ playerId, clientState });
        },
    ),
);

gameRouter.post(
    "/rejoin/:code",
    requirePlayer,
    asyncHandler(
        async (req: Request<{ code: string }>, res: Response<RejoinResponse | ErrorResponse>) => {
            const code = req.params.code;
            const playerId = req.session.playerId!;
            const name = req.session.playName;
            let clientState: ClientGameState;
            let isHost: boolean;
            if (name) {
                ({ clientState, isHost } = lobbyService.rejoinGame(code, playerId));
            } else {
                clientState = gameService.getClientState(code, playerId);
                isHost = gameService.isHost(code, playerId);
            }
            res.status(200).send({ playerId, clientState, isHost });
        },
    ),
);

gameRouter.post(
    "/start/:code",
    requirePlayer,
    asyncHandler(async (req: Request<{ code: string }>, res: Response<void | ErrorResponse>) => {
        const code = req.params.code;

        await gameService.startGame(code, req.session.playerId!);
        res.status(204).send();
    }),
);

gameRouter.post(
    "/settings/:code",
    requirePlayer,
    validateBody(SettingsRequestSchema),
    asyncHandler((req: Request<{ code: string }, never, SettingsRequest>, res: Response) => {
        const code = req.params.code;
        const mode = req.body.mode;
        const settings = req.body.settings;

        lobbyService.updateSettings(code, req.session.playerId!, mode, settings);
        res.status(204).send();
    }),
);

gameRouter.get(
    "/state/:code",
    requirePlayer,
    asyncHandler((req: Request<{ code: string }>, res: Response<StateResponse | ErrorResponse>) => {
        const code = req.params.code;

        const state = gameService.getClientState(code, req.session.playerId!);
        const isHost = gameService.isHost(code, req.session.playerId!);

        res.status(200).send({ state, isHost });
    }),
);

gameRouter.post(
    "/submit-answer/:code",
    requirePlayer,
    validateBody(SubmitRequestSchema),
    asyncHandler((req: Request<{ code: string }, never, SubmitRequest>, res: Response) => {
        const code = req.params.code;
        const answer = req.body.answer;

        gameService.submitAnswer(code, req.session.playerId!, answer);
        res.status(204).send();
    }),
);

gameRouter.post(
    "/next-round/:code",
    requirePlayer,
    asyncHandler((req: Request<{ code: string }>, res: Response) => {
        const code = req.params.code;
        const hostId = req.session.playerId!;

        gameService.startRound(code, hostId);

        res.status(204).send();
    }),
);

gameRouter.post(
    "/play-again/:code",
    requirePlayer,
    asyncHandler((req: Request<{ code: string }>, res: Response) => {
        const code = req.params.code;
        const playerId = req.session.playerId!;

        gameService.playAgain(code, playerId);

        res.status(204).send();
    }),
);

gameRouter.post(
    "/host-presenter/:code",
    requirePlayer,
    asyncHandler((req: Request<{ code: string }>, res: Response) => {
        const code = req.params.code;
        const hostId = req.session.playerId!;

        lobbyService.hostPresenter(code, hostId);

        res.status(204).send();
    }),
);

gameRouter.post(
    "/host-player/:code",
    requirePlayer,
    validateBody(HostPlayerRequestSchema),
    asyncHandler((req: Request<{ code: string }, never, HostPlayerRequest>, res: Response) => {
        const code = req.params.code;
        const hostId = req.session.playerId!;
        const name = req.body.name;

        lobbyService.hostPlayer(code, hostId, name);

        req.session.playName = name;

        res.status(204).send();
    }),
);
