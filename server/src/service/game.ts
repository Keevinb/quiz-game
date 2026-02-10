import { HttpError } from "../router/httpError.js";
import { GamePhase, type ClientGameState } from "../../../shared/game/model.js";
import type { GameManager } from "./gameManager.js";
import type { GameModeProvider } from "./gameModeProvider.js";
import { StateMapper } from "../mapper/stateMapper.js";

export class GameService {
    constructor(
        private gameManager: GameManager,
        private modeProvider: GameModeProvider,
    ) {}

    async startGame(code: string): Promise<void> {
        const game = this.gameManager.get(code);
        if (!game) throw new HttpError("Game code does not exist", 404);

        if (game.phase !== GamePhase.Lobby) throw new HttpError("Game already started", 400);
        
        const mode = this.modeProvider.getMode(game.modeState.mode);
        await mode.initialize(game);
        mode.startRound(game);
    }

    getClientState(code: string, playerId: string): ClientGameState {
        const game = this.gameManager.get(code);
        if (!game) throw new HttpError("Game code does not exist", 404);
        if (!game.players.has(playerId) && playerId != game.hostId) {
            throw new HttpError("Forbidden", 403);
        }
        return StateMapper.toClientState(game);
    }
}
