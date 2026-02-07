import {
    MAX_DURATION_SEC,
    MAX_ROUNDS,
    MIN_DURATION_SEC,
    MIN_ROUNDS,
} from "../../../shared/constants.js";
import { HttpError } from "../router/httpError.js";
import { GamePhase, type GameSettings } from "../../../shared/game/model.js";
import type { Broadcaster } from "../realtime/broadcaster.js";
import type { GameManager } from "./gameManager.js";

export class GameService {
    constructor(
        private broadcaster: Broadcaster,
        private gameManager: GameManager,
    ) {}

    async startGame(code: string, settings: GameSettings): Promise<boolean> {
        //TODO: Questions...
        const state = this.gameManager.get(code);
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

    gameSettingsValid(settings: GameSettings): boolean {
        return (
            settings.roundCount >= MIN_ROUNDS &&
            settings.roundCount <= MAX_ROUNDS &&
            settings.roundDurationSeconds >= MIN_DURATION_SEC &&
            settings.roundDurationSeconds <= MAX_DURATION_SEC
        );
    }
}
