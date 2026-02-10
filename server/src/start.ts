import express from "express";
import { gameRouter, initGameRouter } from "./router/game.js";
import { createServer } from "http";
import { Server } from "socket.io";
import { SocketIOManager } from "./realtime/socketIOManager.js";
import type { ClientEvents, ServerEvents } from "../../shared/events.js";
import { ErrorHandler } from "./middleware/errorHandler.js";
import { GameManager } from "./service/gameManager.js";
import { GameService } from "./service/game.js";
import { LobbyService } from "./service/lobby.js";
import { GameModeProvider } from "./service/gameModeProvider.js";
import cors from 'cors'

export const app = express();
export const httpServer = createServer(app);
export const io = new Server<ClientEvents, ServerEvents>(httpServer, {
    cors: { origin: "*" }, // TODO: change to secure cors (only traffic from our client should be accepted)
});
export const broadcaster = new SocketIOManager(io);

export const gameManager = new GameManager();
export const gameModeProvider = new GameModeProvider(broadcaster);

export const gameService = new GameService(gameManager, gameModeProvider);
export const lobbyService = new LobbyService(broadcaster, gameManager);

initGameRouter(lobbyService, gameService);

app.use(cors({origin: '*'}))
app.use(express.json());
app.use("/game", gameRouter);
//ErrorHandler must be at the end of file
app.use(ErrorHandler);
