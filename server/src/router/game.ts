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
    RejoinGameResponse,
    RejoinLobbyResponse,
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

let lobbyService: LobbyService;
let gameService: GameService;

/** Initializes the game router with its required services. */
export function initGameRouter(lobby: LobbyService, game: GameService) {
    lobbyService = lobby;
    gameService = game;
}

/**
 * Express router exposing all player game and lobby endpoints.
 */
export const gameRouter = express.Router();

/* All endpoints may respond with 500 Internal server error if something unexpected happens */
/**
 * @route   POST /create
 * @desc    Create a new game lobby and set host session
 * @res     {201} CreateResponse (code: string, hostId: string)
 */
gameRouter.post(
    "/create",
    asyncHandler((req: Request, res: Response<CreateResponse | ErrorResponse>) => {
        const [code, hostId] = lobbyService.createGame();

        req.session.playerId = hostId;

        res.status(201).send({ code, hostId });
    }),
);

/**
 * @route   POST /join/:code
 * @desc    Join an existing lobby by code
 * @params  code: string
 * @body    {JoinRequest} playerName: string
 * @res     {200} JoinResponse (playerId: string, clientState: QuizState)
 * @res     {400} Validation Error
 * @res     {404} Lobby not found
 * @res     {409} Name already taken in this lobby or lobby is full
 */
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

            res.status(200).send({ playerId, clientState });
        },
    ),
);

/**
 * @route   GET /rejoin-lobby/:code
 * @desc    Restore a player's session within a lobby and returns the current lobby state and player id and host flags.
 * @access  Player Only (Session Required)
 * @params  code: string
 * @res     {200} RejoinLobbyResponse (playerId: string, clientState: QuizState, isHost: boolean, isHostPlayer: boolean)
 * @res     {400} No session
 * @res     {403} Player not in lobby
 * @res     {404} Lobby not found
 */
gameRouter.get(
    "/rejoin-lobby/:code",
    requirePlayer,
    asyncHandler(
        async (
            req: Request<{ code: string }>,
            res: Response<RejoinLobbyResponse | ErrorResponse>,
        ) => {
            const code = req.params.code;
            const playerId = req.session.playerId!;

            const { clientState, isHost, isHostPlayer } = lobbyService.rejoinLobby(code, playerId);

            res.status(200).send({ playerId, clientState, isHost, isHostPlayer });
        },
    ),
);

/**
 * @route   GET /rejoin-game/:code
 * @desc    Restore a player's session within an active game and returns the current game state, player id, and host flags.
 * @access  Player Only (Session Required)
 * @params  code: string
 * @res     {200} RejoinGameResponse (playerId: string, clientState: QuizState, isHost: boolean, isHostPlayer: boolean, answeredPlayers: string[])
 * @res     {400} No session
 * @res     {403} Player not in game
 * @res     {404} Game not found
 */
gameRouter.get(
    "/rejoin-game/:code",
    requirePlayer,
    asyncHandler(
        async (
            req: Request<{ code: string }>,
            res: Response<RejoinGameResponse | ErrorResponse>,
        ) => {
            const code = req.params.code;
            const playerId = req.session.playerId!;

            const { clientState, isHost, isHostPlayer, answeredPlayers } =
                gameService.rejoinGame(code, playerId);

            res.status(200).send({
                playerId,
                clientState,
                isHost,
                isHostPlayer,
                answeredPlayers,
            });
        },
    ),
);

/**
 * @route   POST /start/:code
 * @desc    Transition the lobby into an active game state
 * @access  Player Only (Host check performed in service)
 * @params  code: string
 * @res     {204} Success
 * @res     {400} No session
 * @res     {403} Player not host
 * @res     {404} Lobby not found
 */
gameRouter.post(
    "/start/:code",
    requirePlayer,
    asyncHandler(async (req: Request<{ code: string }>, res: Response<void | ErrorResponse>) => {
        const code = req.params.code;

        await gameService.startGame(code, req.session.playerId!);
        res.status(204).send();
    }),
);

/**
 * @route   POST /settings/:code
 * @desc    Update lobby game mode and settings
 * @access  Player Only (Host check performed in service)
 * @params  code: string
 * @body    {SettingsRequest} mode: string, settings: GameSettings
 * @res     {204} Success
 * @res     {400} Validation Error, Invalid settings, or Game already started
 * @res     {403} Player not host
 * @res     {404} Lobby not found
 */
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

/**
 * @route   GET /state/:code
 * @desc    Fetch the current game state and role for the requester
 * @access  Player Only (Session Required)
 * @params  code: string
 * @res     {200} StateResponse (state: QuizState, isHost: boolean)
 * @res     {400} No session
 * @res     {403} Player not in game
 * @res     {404} Game not found
 */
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

/**
 * @route   POST /submit-answer/:code
 * @desc    Submit a player's answer for the current round
 * @access  Player Only (Session Required)
 * @params  code: string
 * @body    {SubmitRequest} answer: number
 * @res     {204} Success
 * @res     {400} No session, Invalid answer, or validation error
 * @res     {403} Player not in game
 * @res     {404} Game not found
 * @res     {409} Player has already answered this round or Player not in playing state
 */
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

/**
 * @route   POST /next-round/:code
 * @desc    Advance the game to the next round
 * @access  Player Only (Host check performed in service)
 * @params  code: string
 * @res     {204} Success
 * @res     {400} No session, Game not in correct phase, or No active players
 * @res     {403} Player not host
 * @res     {404} Game not found
 */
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

/**
 * @route   POST /play-again/:code
 * @desc    Reset the game state to play another match in the same lobby
 * @access  Player Only (Session Required)
 * @params  code: string
 * @res     {204} Success
 * @res     {400} No session or Game already started
 * @res     {403} Player not in game
 * @res     {404} Game not found
 */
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

/**
 * @route   POST /host-presenter/:code
 * @desc    Switch the host to "Presenter" mode
 * @access  Player Only (Host check performed in service)
 * @params  code: string
 * @res     {204} Success
 * @res     {400} No session or Game not in lobby phase
 * @res     {403} Player not host
 * @res     {404} Game not found
 */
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

/**
 * @route   POST /host-player/:code
 * @desc    Switch the host to "Player" mode with a chosen name
 * @access  Player Only (Host check performed in service)
 * @params  code: string
 * @body    {HostPlayerRequest} name: string
 * @res     {204} Success
 * @res     {400} No session, Game not in lobby phase, host already a player, or Validation error
 * @res     {403} Player not host
 * @res     {404} Game not found
 * @res     {409} Name already taken in this lobby
 */
gameRouter.post(
    "/host-player/:code",
    requirePlayer,
    validateBody(HostPlayerRequestSchema),
    asyncHandler((req: Request<{ code: string }, never, HostPlayerRequest>, res: Response) => {
        const code = req.params.code;
        const hostId = req.session.playerId!;
        const name = req.body.name;

        lobbyService.hostPlayer(code, hostId, name);

        res.status(204).send();
    }),
);

/**
 * @route   POST /leave/:code
 * @desc    Remove player from the lobby/game
 * @access  Player Only (Session Required)
 * @params  code: string
 * @res     {204} Success
 * @res     {400} No session
 * @res     {403} Player not in game
 * @res     {404} Game not found
 */
gameRouter.post(
    "/leave/:code",
    requirePlayer,
    asyncHandler((req: Request<{ code: string }>, res: Response) => {
        const code = req.params.code;
        const playerId = req.session.playerId!;

        lobbyService.leaveLobby(code, playerId);

        res.status(204).send();
    }),
);
