import { GameMode } from "../../../shared/game/model.js";
import type { Broadcaster } from "../broadcast/broadcaster.js";
import type { GameModeStrategy } from "./modes/gameModeStrategy.js";
import { IntervalGameMode } from "./modes/intervalMode.js";
import { QuizGameMode } from "./modes/quizMode.js";

export class GameModeProvider {
    private quizMode: QuizGameMode;
    private intervalMode: IntervalGameMode;

    constructor(broadcaster: Broadcaster) {
        this.quizMode = new QuizGameMode(broadcaster);
        this.intervalMode = new IntervalGameMode(broadcaster);
    }

    getMode(mode: GameMode): GameModeStrategy {
        switch (mode) {
            case GameMode.Quiz:
                return this.quizMode;
            case GameMode.Interval:
                return this.intervalMode;
            default:
                throw new Error(`Invalid game mode ${mode}`);
        }
    }
}
