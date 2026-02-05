import {
    CODE_LENGTH,
    DEFAULT_DURATION,
    DEFAULT_ROUNDS,
    MAX_DURATION_SEC,
    MAX_PLAYERS,
    MAX_ROUNDS,
    MIN_DURATION_SEC,
    MIN_ROUNDS,
} from "../../../shared/constants.js";
import { customAlphabet, nanoid } from "nanoid";
import { HttpError } from "../router/httpError.js";
import type { GameState } from "../model/game.js";
import {
    GameMode,
    GamePhase,
    PlayerStatus,
    type ClientGameState,
    type GameSettings,
    type Player,
} from "../../../shared/game/model.js";
import type { Broadcaster } from "../realtime/broadcaster.js";

export class GameService {
    private gameStates: Map<string, GameState> = new Map();

    constructor(private broadcaster: Broadcaster) {}

    createGame(): [string, string] {
        const hostId = nanoid();

        const codeid = customAlphabet("23456789", CODE_LENGTH);
        let code = codeid();
        while (this.gameStates.has(code)) {
            code = codeid();
        }

        const state = {
            code: code,
            phase: GamePhase.Lobby,
            settings: {
                mode: GameMode.Quiz,
                roundCount: DEFAULT_ROUNDS,
                roundDurationSeconds: DEFAULT_DURATION,
            },
            players: new Map(),
            rounds: [],
            currentRoundIndex: 0,
            hostId,
        };
        this.gameStates.set(code, state);

        return [code, hostId];
    }

    async startGame(code: string, settings: GameSettings): Promise<boolean> {
        //TODO: Questions...
        const state = this.gameStates.get(code);
        if (!state) throw new HttpError("Game code does not exist", 404);

        if (!this.gameSettingsValid(settings)) throw new HttpError("Settings invalid", 400);

        state.settings = settings;
        state.phase = GamePhase.Playing;

        this.broadcaster.sendToRoom(
            code,
            "round-started",
            state.rounds[0]!.question.text,
            state.rounds[0]!.endsAt,
        );
        return true;
    }

    joinGame(code: string, playerName: string): string {
        const state = this.gameStates.get(code);

        if (!state) throw new HttpError("Game code does not exist", 404);
        if (state.players.size >= MAX_PLAYERS) throw new HttpError("Lobby is full", 409);
        if (state.players.has(playerName)) throw new HttpError("Playername already exists", 409);

        const playerId = nanoid();
        const player: Player = {
            id: playerId,
            name: playerName,
            score: 0,
            status: PlayerStatus.Lobby,
        };

        state.players.set(playerId, player);

        // technically the player doesn't join the websocket room until they get back their playerId and emit a register event
        this.broadcaster.sendToRoom(code, "player-joined", player);
        return playerId;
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

    getClientState(code: string): ClientGameState {
        const state = this.gameStates.get(code);
        if (!state) throw new HttpError("Game code does not exist", 404);

        return this.createClientState(state);
    }

    getStates(): Map<string, GameState> {
        return new Map(structuredClone(Array.from(this.gameStates)));
    }
}
