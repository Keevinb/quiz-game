import { customAlphabet, nanoid } from "nanoid";
import type { Broadcaster } from "@src/broadcast/broadcaster.js";
import type { GameManager } from "./gameManager.js";
import {
    CODE_ALPHABET,
    CODE_LENGTH,
    DEFAULT_DURATION,
    DEFAULT_ROUNDS,
    MAX_DURATION_SEC,
    MAX_PLAYERS,
    MAX_ROUNDS,
    MIN_DURATION_SEC,
    MIN_ROUNDS,
} from "@shared/constants.js";
import {
    GameMode,
    GamePhase,
    PlayerStatus,
    type ClientGameState,
    type GameSettings,
    type Player,
} from "@shared/game/model.js";
import { HttpError } from "@src/router/httpError.js";
import { StateMapper } from "@src/mapper/stateMapper.js";
import type { Game, QuizModeState } from "@src/model/game.js";

/**
 * Service responsible for creating games and managing the lobby phase.
 */
export class LobbyService {
    /** Creates a new lobby service. */
    constructor(
        private broadcaster: Broadcaster,
        private gameManager: GameManager,
    ) {}

    /**
     * Creates a new game with a unique lobby code and host id.
     *
     * @returns A tuple of `[code, hostId]`.
     */
    createGame(): [string, string] {
        const hostId = nanoid();

        const codeid = customAlphabet(CODE_ALPHABET, CODE_LENGTH);
        let code = codeid();
        while (this.gameManager.has(code)) {
            code = codeid();
        }

        const quizModeState: QuizModeState = {
            mode: GameMode.Quiz,
            rounds: [],
        };

        const game = {
            code: code,
            phase: GamePhase.Lobby,
            settings: {
                mode: GameMode.Quiz,
                roundCount: DEFAULT_ROUNDS,
                roundDurationSeconds: DEFAULT_DURATION,
            },
            players: new Map(),
            currentRoundIndex: 0,
            hostId,
            modeState: quizModeState,
            lastActivity: Date.now(),
        };
        this.gameManager.create(code, game);

        return [code, hostId];
    }

    /** Adds a player to an existing lobby. */
    joinGame(code: string, playerName: string): { playerId: string; clientState: ClientGameState } {
        const game = this.getGameOrThrow(code);
        if (game.players.size >= MAX_PLAYERS) throw new HttpError("Lobby is full", 409);
        if (game.players.values().some((p) => p.name === playerName)) {
            throw new HttpError("Playername already exists", 409);
        }
        const playerId = nanoid();
        const player: Player = {
            id: playerId,
            name: playerName,
            score: 0,
            status: PlayerStatus.Lobby,
        };

        game.players.set(playerId, player);
        const clientState = StateMapper.toClientState(game);

        // technically the player doesn't join the websocket room until they get back their playerId and emit a register event
        this.broadcaster.sendToRoom(code, "player-joined", player);

        game.lastActivity = Date.now();

        return { playerId, clientState };
    }

    /** Rejoins a lobby, returning the current client state and host flags. */
    rejoinLobby(
        code: string,
        playerId: string,
    ): {
        clientState: ClientGameState;
        isHost: boolean;
        isHostPlayer: boolean;
    } {
        const game = this.getGameOrThrow(code);
        const isHost = game.hostId === playerId;
        const isPlayer = game.players.has(playerId);
        const isHostPlayer = isHost && isPlayer;
        if (!isPlayer && !isHost) {
            throw new HttpError("Player not in lobby", 403);
        }

        const clientState = StateMapper.toClientState(game);

        return { clientState, isHost, isHostPlayer };
    }

    /** Updates game settings and mode, only allowed for the host. */
    updateSettings(code: string, hostId: string, mode: GameMode, settings: GameSettings): void {
        const game = this.getGameOrThrow(code);
        if (hostId !== game.hostId) throw new HttpError("Only the host can change settings", 403);
        if (!this.settingsValid(settings)) throw new HttpError("invalid settings", 400);
        if (game.phase !== GamePhase.Lobby) {
            throw new HttpError("Can only change settings in the lobby", 400);
        }
        game.modeState.mode = mode;
        game.settings = settings;

        this.broadcaster.sendToRoom(code, "settings-updated", mode, settings);
    }

    /** Ensures the host is also participating as a player in the lobby. */
    hostPlayer(code: string, hostId: string, name: string): void {
        const game = this.getGameOrThrow(code);
        if (game.phase !== GamePhase.Lobby) {
            throw new HttpError("Can only swap to player in lobby", 400);
        }
        if (hostId !== game.hostId) throw new HttpError("Only host can swap to player", 403);
        if (game.players.values().some((p) => p.name === name)) {
            throw new HttpError("Playername already exists", 409);
        }
        if (game.players.has(hostId)) {
            throw new HttpError("Host is already a player", 400);
        }
        const player: Player = {
            id: hostId,
            name,
            score: 0,
            status: PlayerStatus.Lobby,
        };

        game.players.set(hostId, player);
        this.broadcaster.sendToRoom(code, "player-joined", player);
    }

    /** Switches the host from being a player to being a presenter only. */
    hostPresenter(code: string, hostId: string): void {
        const game = this.getGameOrThrow(code);
        if (game.phase !== GamePhase.Lobby) {
            throw new HttpError("Can only swap to presenter in lobby", 400);
        }
        if (hostId !== game.hostId) throw new HttpError("Only host can swap to presenter", 403);

        if (game.players.has(hostId)) {
            game.players.delete(hostId);
            this.broadcaster.sendToRoom(code, "player-left", hostId);
        }
    }

    /** Removes a player from the lobby and reassigns or cleans up host state. */
    leaveLobby(code: string, playerId: string): void {
        const game = this.getGameOrThrow(code);

        if (!game.players.has(playerId) && game.hostId !== playerId) {
            throw new HttpError("Player not in game", 404);
        }

        game.players.delete(playerId);
        this.broadcaster.leaveRoom(code, playerId);
        this.broadcaster.sendToRoom(code, "player-left", playerId);

        if (game.hostId === playerId) {
            const remaining = [...game.players.values()];
            if (remaining.length > 0) {
                game.hostId = remaining[0]!.id;

                this.broadcaster.sendToRoom(code, "new-host", game.hostId);
            } else {
                this.broadcaster.cleanUpRoom(code);
                this.gameManager.delete(code);
            }
        }
    }

    private getGameOrThrow(code: string): Game {
        const game = this.gameManager.get(code);
        if (!game) throw new HttpError("Game code does not exist", 404);
        return game;
    }

    private settingsValid(settings: GameSettings): boolean {
        return (
            settings.roundCount >= MIN_ROUNDS &&
            settings.roundCount <= MAX_ROUNDS &&
            settings.roundDurationSeconds >= MIN_DURATION_SEC &&
            settings.roundDurationSeconds <= MAX_DURATION_SEC
        );
    }
}
