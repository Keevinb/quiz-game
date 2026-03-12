import { GameMode, GamePhase, type ClientGameState } from "@shared/game/model.js";
import type { QuizState } from "@shared/game/quiz.js";
import type { Game, QuizModeState } from "@src/model/game.js";

/**
 * Maps internal server game state to the client-safe representation.
 */
export class StateMapper {
    /** Converts a server game instance to the client-safe state shape. */
    static toClientState(game: Game): ClientGameState {
        if (game.modeState.mode === GameMode.Quiz) {
            return this.mapQuizState(game);
        }
        throw new Error("invalid game mode");
    }

    private static mapQuizState(game: Game): QuizState {
        const quizState = game.modeState as QuizModeState;

        const base = {
            mode: GameMode.Quiz as const,
            code: game.code,
            settings: game.settings,
            players: Array.from(game.players.values()),
            currentRoundIndex: game.currentRoundIndex,
        };

        switch (game.phase) {
            case GamePhase.Lobby: {
                return {
                    ...base,
                    phase: GamePhase.Lobby,
                };
            }
            case GamePhase.Playing: {
                const round = quizState.rounds[game.currentRoundIndex];
                if (!round) throw new Error("currentRoundIndex out of bounds");

                return {
                    ...base,
                    phase: GamePhase.Playing,
                    currentQuestion: round.question.text,
                    endsAt: round.endsAt,
                };
            }
            case GamePhase.RoundResult: {
                const round = quizState.rounds[game.currentRoundIndex];
                if (!round) throw new Error("currentRoundIndex out of bounds");

                return {
                    ...base,
                    phase: GamePhase.RoundResult,
                    currentQuestion: round.question.text,
                    correctAnswer: round.question.answer,
                    roundScores: Object.fromEntries(round.scores) as Record<string, number>,
                    roundAnswers: Object.fromEntries(round.answers) as Record<string, number>,
                };
            }
            case GamePhase.Finished: {
                return {
                    ...base,
                    phase: GamePhase.Finished,
                };
            }
        }
    }
}
