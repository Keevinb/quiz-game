import express from "express";
// import { lobbyRouter } from "./router/lobby";
// import { gameRouter } from "./router/lobby";

export const app = express();

app.use(express.json())
// app.use("/lobby", lobbyRouter)
// app.use("/game", gameRouter)