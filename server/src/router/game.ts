import express, { type Request, type Response } from "express";
import { GameService } from "../service/game.js";
import { HttpError } from "./httpError.js";
import type { ClientGameState, GameSettings } from "../model/game.js";

const gameService = new GameService();

export const gameRouter = express.Router();

gameRouter.post("/create", async (_, res: Response<{code:string} | string>) => {
    try {
        const code = gameService.createGame()
        res.status(201).send({code})
    } catch (e: any){
        if(e instanceof HttpError){
            res.status(e.statusCode).send(e.message)
        } else {
            res.status(500).send();
        }

    }
})

gameRouter.post("/join/:code", async (req: Request<{code: string}, {}, {playerName: string}>, res: Response<{state:ClientGameState} | string>) => {
    try {
        const code = req.params.code;
        const name = req.body.playerName
        const clientState = gameService.joinGame(code, {name: name, score: 0})
        res.status(200).send({state:clientState})
    } catch (e: any){
        if(e instanceof HttpError){
            res.status(e.statusCode).send(e.message)
        } else {
            res.status(500).send();
        }
    }
})

gameRouter.post("/start/:code", async (req: Request<{code: string},{},{settings: GameSettings}>, res: Response) => {
    try {
        const code = req.params.code
        const settings = req.body.settings
        await gameService.startGame(code, settings)
        res.status(200).send()
    } catch (e: any){
        if(e instanceof HttpError){
            res.status(e.statusCode).send(e.message)
        } else {
            res.status(500).send();
        }
    }
})

gameRouter.post("/settings", async (req: Request, res: Response) => {
    try {
        
    } catch (e: any){
        if(e instanceof HttpError){
            res.status(e.statusCode).send(e.message)
        } else {
            res.status(500).send();
        }
    }
})

gameRouter.get("/state", async (req: Request, res: Response) => {
    try {
        
    } catch (e: any){
        if(e instanceof HttpError){
            res.status(e.statusCode).send(e.message)
        } else {
            res.status(500).send();
        }
    }
})

gameRouter.post("/next-round", async (req: Request, res: Response) => {
    try {
        
    } catch (e: any){
        if(e instanceof HttpError){
            res.status(e.statusCode).send(e.message)
        } else {
            res.status(500).send();
        }
    }
})
