import type { IntervalState } from "@shared/game/interval.js";
import { GameMode, GamePhase, type ClientGameState } from "@shared/game/model.js";
import type { QuizState } from "@shared/game/quiz.js";
import type { Game, IntervalModeState, QuizModeState } from "@src/model/game.js";

export class StateMapper {
    static toClientState(game: Game): ClientGameState {
        if (game.modeState.mode === GameMode.Quiz) {
            return this.mapQuizState(game);
        }
        if (game.modeState.mode === GameMode.Interval) {
            return this.mapIntervalState(game);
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
                const finalScores: Record<string, number> = Object.fromEntries(
                    game.players.values().map((p) => [p.id, p.score]),
                );

                return {
                    ...base,
                    phase: GamePhase.Finished,
                    finalScores,
                };
            }
        }
    }

    private static mapIntervalState(game: Game): IntervalState {
        const intervalState = game.modeState as IntervalModeState;

        const base = {
            mode: GameMode.Interval as const,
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
                const round = intervalState.rounds[game.currentRoundIndex];
                if (!round) throw new Error("currentRoundIndex out of bounds");
                const answerTimeLines: Record<string, number[]> = Object.fromEntries(
                    intervalState.answerTimelines,
                );

                return {
                    ...base,
                    phase: GamePhase.Playing,
                    answerTimeLines,
                    currentQuestion: round.question.text,
                    endsAt: round.endsAt,
                };
            }
            case GamePhase.RoundResult: {
                const round = intervalState.rounds[game.currentRoundIndex];
                if (!round) throw new Error("currentRoundIndex out of bounds");
                const answerTimeLines: Record<string, number[]> = Object.fromEntries(
                    intervalState.answerTimelines,
                );

                return {
                    ...base,
                    phase: GamePhase.RoundResult,
                    answerTimeLines,
                    correctAnswer: round.question.answer,
                    roundScores: Object.fromEntries(round.scores) as Record<string, number>,
                };
            }
            case GamePhase.Finished: {
                const finalScores: Record<string, number> = Object.fromEntries(
                    game.players.values().map((p) => [p.id, p.score]),
                );
                const answerTimeLines: Record<string, number[]> = Object.fromEntries(
                    intervalState.answerTimelines,
                );

                return {
                    ...base,
                    phase: GamePhase.Finished,
                    answerTimeLines,
                    finalScores,
                };
            }
        }
    }
}
