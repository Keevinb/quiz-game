import express, { type Request, type Response } from "express";
import { GameService } from "../service/game.js";
import { HttpError } from "./httpError.js";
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

gameRouter.post("/create", async (_, res: Response<CreateResponse | ErrorResponse>) => {
    try {
        const [code, hostId] = gameService.createGame();
        res.status(201).send({ code, hostId });
    } catch (e: unknown) {
        if (e instanceof HttpError) {
            res.status(e.statusCode).send({ error: e.message });
        } else {
            res.status(500).send();
        }
    }
});

gameRouter.post(
    "/join/:code",
    async (
        req: Request<{ code: string }, never, JoinRequest>,
        res: Response<JoinResponse | ErrorResponse>,
    ) => {
        try {
            const code = req.params.code;
            const name = req.body.playerName;

            const playerId = gameService.joinGame(code, name);
            const clientState = gameService.getClientState(code);

            res.status(200).send({ playerId, state: clientState });
        } catch (e: unknown) {
            if (e instanceof HttpError) {
                res.status(e.statusCode).send({ error: e.message });
            } else {
                res.status(500).send();
            }
        }
    },
);

gameRouter.post(
    "/start/:code",
    async (
        req: Request<{ code: string }, never, StartRequest>,
        res: Response<void | ErrorResponse>,
    ) => {
        try {
            const code = req.params.code;
            const settings = req.body.settings;
            await gameService.startGame(code, settings);
            res.status(200).send();
        } catch (e: unknown) {
            if (e instanceof HttpError) {
                res.status(e.statusCode).send({ error: e.message });
            } else {
                res.status(500).send();
            }
        }
    },
);

gameRouter.post("/settings", async (_req: Request, res: Response) => {
    try {
        //TODO: implement
    } catch (e: unknown) {
        if (e instanceof HttpError) {
            res.status(e.statusCode).send(e.message);
        } else {
            res.status(500).send();
        }
    }
});

gameRouter.get("/state", async (_req: Request, res: Response) => {
    try {
        //TODO: implement
    } catch (e: unknown) {
        if (e instanceof HttpError) {
            res.status(e.statusCode).send(e.message);
        } else {
            res.status(500).send();
        }
    }
});

gameRouter.post("/next-round", async (_req: Request, res: Response) => {
    try {
        //TODO: implement
    } catch (e: unknown) {
        if (e instanceof HttpError) {
            res.status(e.statusCode).send(e.message);
        } else {
            res.status(500).send();
        }
    }
});
