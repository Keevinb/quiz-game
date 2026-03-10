import express from "express";
import { gameRouter, initGameRouter } from "./router/game.js";
import { createServer } from "http";
import { Server } from "socket.io";
import { SocketIOManager } from "./broadcast/socketIOManager.js";
import type { ClientEvents, ServerEvents } from "@shared/events.js";
import { ErrorHandler } from "./middleware/errorHandler.js";
import { GameManager } from "./service/gameManager.js";
import { GameService } from "./service/game.js";
import { LobbyService } from "./service/lobby.js";
import { GameModeProvider } from "./service/modes/gameModeProvider.js";
import cors from "cors";
import createMemoryStore from "memorystore";
import session from "express-session";
import { AdminService } from "./service/admin.js";
import { adminRouter, initAdminRouter } from "./router/admin.js";
import { QuestionService } from "./service/question.js";

const EightHours = 8 * 60 * 60 * 1000;

if (!process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL environment variable is not defined");
}
export const app = express();
export const httpServer = createServer(app);
export const io = new Server<ClientEvents, ServerEvents>(httpServer, {
    cors: { origin: process.env.CLIENT_URL },
});
export const broadcaster = new SocketIOManager(io);
export const gameManager = new GameManager(broadcaster);

export const questionService = new QuestionService();
export const gameModeProvider = new GameModeProvider(broadcaster, questionService);

export const gameService = new GameService(gameManager, gameModeProvider);
export const lobbyService = new LobbyService(broadcaster, gameManager);
export const adminService = new AdminService();

initGameRouter(lobbyService, gameService);
initAdminRouter(adminService, questionService);

const MemoryStore = createMemoryStore(session);

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

app.use(
    session({
        cookie: { maxAge: EightHours, httpOnly: true, sameSite: "lax" },
        store: new MemoryStore({ checkPeriod: EightHours }),
        secret: process.env.SESSION_SECRET || "test-secret",
        resave: false,
        saveUninitialized: false,
    }),
);

app.use(express.json());
app.use("/game", gameRouter);
app.use("/admin", adminRouter);

app.use(express.static("public"));

app.get("*path", (_req, res) => {
    res.sendFile("index.html", { root: "public" });
});

//ErrorHandler must be at the end of file
app.use(ErrorHandler);
