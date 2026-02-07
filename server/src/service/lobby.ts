import { customAlphabet, nanoid } from "nanoid";
import type { Broadcaster } from "../realtime/broadcaster.js";
import type { GameManager } from "./gameManager.js";
import {
    CODE_LENGTH,
    DEFAULT_DURATION,
    DEFAULT_ROUNDS,
    MAX_PLAYERS,
} from "../../../shared/constants.js";
import {
    GameMode,
    GamePhase,
    PlayerStatus,
    type ClientGameState,
    type Player,
} from "../../../shared/game/model.js";
import { HttpError } from "../router/httpError.js";
import { StateMapper } from "../mapper/stateMapper.js";

export class LobbyService {
    constructor(
        private broadcaster: Broadcaster,
        private gameManager: GameManager,
    ) {}

    createGame(): [string, string] {
        const hostId = nanoid();

        const codeid = customAlphabet("23456789", CODE_LENGTH);
        let code = codeid();
        while (this.gameManager.has(code)) {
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
        this.gameManager.create(code, state);

        return [code, hostId];
    }

    joinGame(code: string, playerName: string): { playerId: string; clientState: ClientGameState } {
        const state = this.gameManager.get(code);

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
        const clientState = StateMapper.toClientState(state);

        // technically the player doesn't join the websocket room until they get back their playerId and emit a register event
        this.broadcaster.sendToRoom(code, "player-joined", player);
        return { playerId, clientState };
    }
}
