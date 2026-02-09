import type { IntervalState } from "../../../shared/game/interval.js";
import { GameMode, GamePhase, type ClientGameState } from "../../../shared/game/model.js";
import type { QuizState } from "../../../shared/game/quiz.js";
import type { Game, IntervalModeState, QuizModeState } from "../model/game.js";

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
                    correctAnswer: round.question.answer,
                    roundScores: round.scores, //TODO: Decide if we want to send score or answer
                };
            }
            case GamePhase.Finished: {
                const finalScores = new Map(
                    Array.from(game.players.values()).map((p) => [p.id, p.score]),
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

                return {
                    ...base,
                    phase: GamePhase.Playing,
                    answerTimeLines: intervalState.answerTimelines,
                    currentQuestion: round.question.text,
                    endsAt: round.endsAt,
                };
            }
            case GamePhase.RoundResult: {
                const round = intervalState.rounds[game.currentRoundIndex];
                if (!round) throw new Error("currentRoundIndex out of bounds");

                return {
                    ...base,
                    phase: GamePhase.RoundResult,
                    answerTimeLines: intervalState.answerTimelines,
                    correctAnswer: round.question.answer,
                    roundScores: round.scores,
                };
            }
            case GamePhase.Finished: {
                const finalScores = new Map(
                    Array.from(game.players.values().map((p) => [p.id, p.score])),
                );

                return {
                    ...base,
                    phase: GamePhase.Finished,
                    answerTimeLines: intervalState.answerTimelines,
                    finalScores,
                };
            }
        }
    }
}
