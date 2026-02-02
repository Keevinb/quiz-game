import express from "express";
import { gameRouter } from "./router/game.js";

export const app = express();

app.use(express.json())
app.use("/game", gameRouter)
