import { HttpError } from "@src/router/httpError.js";
import { GamePhase, type ClientGameState } from "@shared/game/model.js";
import type { GameManager } from "./gameManager.js";
import type { GameModeProvider } from "./gameModeProvider.js";
import { StateMapper } from "@src/mapper/stateMapper.js";
import type { Game } from "@src/model/game.js";

export class GameService {
    constructor(
        private gameManager: GameManager,
        private modeProvider: GameModeProvider,
    ) {}

    async startGame(code: string, hostId: string): Promise<void> {
        const game = this.getGameOrThrow(code);

        if (hostId !== game.hostId) throw new HttpError("Only host can start game", 403);

        const mode = this.modeProvider.getMode(game.modeState.mode);
        await mode.initialize(game);
        mode.startGame(game);
    }

    submitAnswer(code: string, playerId: string, answer: number): void {
        const game = this.getGameOrThrow(code);

        if (!game.players.has(playerId)) throw new HttpError("Player not in game", 403);

        const mode = this.modeProvider.getMode(game.modeState.mode);
        mode.submitAnswer(game, playerId, answer);
    }

    startRound(code: string, hostId: string): void {
        const game = this.getGameOrThrow(code);

        if (hostId !== game.hostId) throw new HttpError("Only host can start round", 403);

        const mode = this.modeProvider.getMode(game.modeState.mode);
        mode.startRound(game);
    }

    playAgain(code: string, playerId: string): void {
        const game = this.getGameOrThrow(code);

        if (game.phase !== GamePhase.Finished && game.phase !== GamePhase.Lobby) {
            throw new HttpError("Can only play again when game is finished", 400);
        }

        const isHost = playerId === game.hostId;
        const isPlayer = game.players.has(playerId);

        if (!isHost && !isPlayer) {
            throw new HttpError("Player not in game", 403);
        }

        if (isHost) {
            game.phase = GamePhase.Lobby;
        }

        if (isPlayer) {
            const mode = this.modeProvider.getMode(game.modeState.mode);
            mode.playAgain(game, playerId);
        }
    }

    getClientState(code: string, playerId: string): ClientGameState {
        const game = this.getGameOrThrow(code);

        if (!game.players.has(playerId) && playerId != game.hostId) {
            throw new HttpError("Forbidden", 403);
        }
        return StateMapper.toClientState(game);
    }
    isHost(code: string, playerId: string): boolean {
        const game = this.getGameOrThrow(code);
        return playerId === game.hostId;
    }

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
        if (game.phase === GamePhase.Lobby) {
            throw new HttpError("Game has not started", 403);
        } else if (game.phase === GamePhase.Finished) {
            throw new HttpError("Game is finished", 403);
        }
        
        const clientState = StateMapper.toClientState(game);
        const hasAnswered = game.modeState.rounds[game.currentRoundIndex]!.answers.has(playerId);
        const answeredPlayers = game.modeState.rounds[game.currentRoundIndex]!.answers.keys().toArray();
        
        return { clientState, isHost, isHostPlayer, hasAnswered, answeredPlayers };
    }

    private getGameOrThrow(code: string): Game {
        const game = this.gameManager.get(code);
        if (!game) throw new HttpError("Game code does not exist", 404);
        return game;
    }
}
