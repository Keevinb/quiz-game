import {
    MAX_DURATION_SEC,
    MAX_ROUNDS,
    MIN_DURATION_SEC,
    MIN_ROUNDS,
} from "../../../shared/constants.js";
import { customAlphabet } from "nanoid";
import { HttpError } from "../router/httpError.js";
import type { GameState } from "../model/game.js";
import {
    GameMode,
    GamePhase,
    type ClientGameState,
    type GameSettings,
    type Player,
} from "../../../shared/model/game.js";

export class GameService {
    private gameStates: Map<string, GameState> = new Map();

    createGame(): string {
        const nanoid = customAlphabet("BCDFGHJKLMNPQRSTVWXYZ", 6);
        let code = nanoid();
        while (this.gameStates.has(code)) {
            code = nanoid();
        }
        const state = {
            code: code,
            phase: GamePhase.Lobby,
            settings: {
                mode: GameMode.Quiz,
                roundCount: 10,
                roundDurationSeconds: 60,
            },
            players: new Map(),
            rounds: [],
            currentRoundIndex: 0,
        };

        this.gameStates.set(code, state);

        return code;
    }

    async startGame(code: string, settings: GameSettings): Promise<boolean> {
        //TODO: add logic for websocket broadcasting
        //TODO: Questions...
        const state = this.gameStates.get(code);
        if (!state) throw new HttpError("Game code does not exist", 404);

        if (!this.gameSettingsValid(settings)) throw new HttpError("Settings invalid", 400);

        state.settings = settings;
        state.phase = GamePhase.Playing;
        return true;
    }

    joinGame(code: string, player: Player): ClientGameState {
        //TODO: Add logic to add websocket connection for player.
        const state = this.gameStates.get(code);
        if (!state) throw new HttpError("Game code does not exist", 404);

        if (state.players.has(player.name)) throw new HttpError("Playername already exists", 409);

        if (state.phase !== GamePhase.Lobby) throw new HttpError("Game has already started", 409);

        state.players.set(player.name, player);
        return this.createClientState(state);
    }

    gameSettingsValid(settings: GameSettings): boolean {
        return (
            settings.roundCount >= MIN_ROUNDS &&
            settings.roundCount <= MAX_ROUNDS &&
            settings.roundDurationSeconds >= MIN_DURATION_SEC &&
            settings.roundDurationSeconds <= MAX_DURATION_SEC
        );
    }

    createClientState(state: GameState): ClientGameState {
        const clientState = {
            code: state.code,
            phase: state.phase,
            settings: state.settings,
            players: state.players.values().toArray(),
            currentRoundIndex: state.currentRoundIndex,
            currentQuestion:
                state.phase == GamePhase.Playing
                    ? state.rounds[state.currentRoundIndex]!.question.text
                    : null,
            endsAt:
                state.phase == GamePhase.Playing
                    ? state.rounds[state.currentRoundIndex]!.endsAt
                    : null,
            correctAnswer:
                state.phase == GamePhase.RoundResult
                    ? state.rounds[state.currentRoundIndex]!.question.answer
                    : null,
            roundScores:
                state.phase == GamePhase.RoundResult
                    ? state.rounds[state.currentRoundIndex]!.answers
                    : null,
        };
        return clientState;
    }

    getStates(): Map<string, GameState> {
        return new Map(structuredClone(Array.from(this.gameStates)));
    }
}
