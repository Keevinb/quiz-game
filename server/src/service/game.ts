import { HttpError } from "@src/router/httpError.js";
import { GamePhase, type ClientGameState } from "@shared/game/model.js";
import type { GameManager } from "./gameManager.js";
import type { GameModeProvider } from "./modes/gameModeProvider.js";
import { StateMapper } from "@src/mapper/stateMapper.js";
import type { Game } from "@src/model/game.js";

/**
 * Service responsible for running games after they have been created in a lobby.
 *
 * @remarks
 * This delegates mode-specific behavior to a {@link GameModeProvider}.
 */
export class GameService {
    /** Creates a new game service. */
    constructor(
        private gameManager: GameManager,
        private modeProvider: GameModeProvider,
    ) {}

    /**
     * Starts a game for the given lobby code if requested by the host.
     *
     * @throws {HttpError} If the caller is not the host or the game is missing.
     */
    async startGame(code: string, hostId: string): Promise<void> {
        const game = this.getGameOrThrow(code);

        if (hostId !== game.hostId) throw new HttpError("Only host can start game", 403);

        game.lastActivity = Date.now();

        const mode = this.modeProvider.getMode(game.modeState.mode);
        await mode.initialize(game);
        mode.startGame(game);
    }

    /**
     * Submits an answer for the current round on behalf of a player.
     *
     * @param answer - Answer value (0–100).
     */
    submitAnswer(code: string, playerId: string, answer: number): void {
        const game = this.getGameOrThrow(code);

        if (!game.players.has(playerId)) throw new HttpError("Player not in game", 403);

        const mode = this.modeProvider.getMode(game.modeState.mode);
        mode.submitAnswer(game, playerId, answer);
    }

    /** Starts the next round in an ongoing game. */
    startRound(code: string, hostId: string): void {
        const game = this.getGameOrThrow(code);

        if (hostId !== game.hostId) throw new HttpError("Only host can start round", 403);

        game.lastActivity = Date.now();

        const mode = this.modeProvider.getMode(game.modeState.mode);
        mode.startRound(game);
    }

    /** Lets a player opt into playing again after the game has finished. */
    playAgain(code: string, playerId: string): void {
        const game = this.getGameOrThrow(code);

        if (game.phase !== GamePhase.Finished && game.phase !== GamePhase.Lobby) {
            throw new HttpError("Game already started", 400);
        }

        const isHost = playerId === game.hostId;
        const isPlayer = game.players.has(playerId);

        if (!isHost && !isPlayer) {
            throw new HttpError("Player not in game", 403);
        }

        game.lastActivity = Date.now();

        if (isHost) {
            game.phase = GamePhase.Lobby;
        }

        if (isPlayer) {
            const mode = this.modeProvider.getMode(game.modeState.mode);
            mode.playAgain(game, playerId);
        }
    }

    /**
     * Returns the client-safe representation of the game state for a given player.
     *
     * @throws {HttpError} If the player is not part of the game.
     */
    getClientState(code: string, playerId: string): ClientGameState {
        const game = this.getGameOrThrow(code);

        if (!game.players.has(playerId) && playerId != game.hostId) {
            throw new HttpError("Forbidden", 403);
        }
        return StateMapper.toClientState(game);
    }

    /** Checks whether the given player is the host of the game. */
    isHost(code: string, playerId: string): boolean {
        const game = this.getGameOrThrow(code);
        return playerId === game.hostId;
    }

    /** Rejoins a running game, returning state and metadata that the client needs. */
    rejoinGame(
        code: string,
        playerId: string,
    ): {
        clientState: ClientGameState;
        isHost: boolean;
        isHostPlayer: boolean;
        hasAnswered: boolean;
        answeredPlayers: string[];
    } {
        const game = this.getGameOrThrow(code);
        const isHost = game.hostId === playerId;
        const isPlayer = game.players.has(playerId);
        const isHostPlayer = isHost && isPlayer;
        if (!isPlayer && !isHost) {
            throw new HttpError("Player not in game", 403);
        }

        const clientState = StateMapper.toClientState(game);
        const hasAnswered = game.modeState.rounds[game.currentRoundIndex]!.answers.has(playerId);
        const answeredPlayers =
            game.modeState.rounds[game.currentRoundIndex]!.answers.keys().toArray();

        return { clientState, isHost, isHostPlayer, hasAnswered, answeredPlayers };
    }

    private getGameOrThrow(code: string): Game {
        const game = this.gameManager.get(code);
        if (!game) throw new HttpError("Game code does not exist", 404);
        return game;
    }
}
