import { GameMode } from "@shared/game/model.js";
import type { Broadcaster } from "@src/broadcast/broadcaster.js";
import type { GameModeStrategy } from "./modes/gameModeStrategy.js";
import { QuizGameMode } from "./modes/quizMode.js";
import type { IQuestionService } from "./questionInterface.js";

export class GameModeProvider {
    private quizMode: QuizGameMode;

    constructor(broadcaster: Broadcaster, questionService: IQuestionService) {
        this.quizMode = new QuizGameMode(broadcaster, questionService);
    }

    getMode(mode: GameMode): GameModeStrategy {
        switch (mode) {
            case GameMode.Quiz:
                return this.quizMode;
            default:
                throw new Error(`Invalid game mode ${mode}`);
        }
    }
}
