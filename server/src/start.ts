import express from "express";
import { gameRouter, initGameRouter } from "./router/game.js";
import { createServer } from "http";
import { Server } from "socket.io";
import { SocketIOManager } from "./realtime/socketIOManager.js";
import type { ClientEvents, ServerEvents } from "../../shared/events.js";
import { ErrorHandler } from "./middleware/errorHandler.js";

export const app = express();
export const httpServer = createServer(app);
export const io = new Server<ClientEvents, ServerEvents>(httpServer, {
    cors: { origin: "*" },
});
export const broadcaster = new SocketIOManager(io);
initGameRouter(broadcaster);

app.use(express.json());
app.use("/game", gameRouter);
//ErrorHandler must be at the end of file
app.use(ErrorHandler);
