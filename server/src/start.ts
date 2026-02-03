import express from "express";
import { gameRouter } from "./router/game.js";
import { createServer } from "http";
import { Server } from "socket.io";
import { SocketIOManager } from "./realtime/socketIOManager.js";
// import { lobbyRouter } from "./router/lobby";
// import { gameRouter } from "./router/lobby";

export const app = express();
export const httpServer = createServer(app);
export const io = new Server(httpServer, {
    cors: { origin: "*" },
});
export const realtimeManager = new SocketIOManager(io);

app.use(express.json());
app.use("/game", gameRouter);
