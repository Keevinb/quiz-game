import { GamePhase, type ClientGameState } from "../../../shared/game/model.js";
import type { GameState } from "../model/game.js";

export class StateMapper {
    static toClientState(state: GameState): ClientGameState {
        const clientState = {
            code: state.code,
            phase: state.phase,
            settings: state.settings,
            players: state.players.values().toArray(),
            currentRoundIndex: state.currentRoundIndex,
            currentQuestion:
                state.phase == GamePhase.Playing
                    ? state.rounds[state.currentRoundIndex]!.question.text
                    : null,
            endsAt:
                state.phase == GamePhase.Playing
                    ? state.rounds[state.currentRoundIndex]!.endsAt
                    : null,
            correctAnswer:
                state.phase == GamePhase.RoundResult
                    ? state.rounds[state.currentRoundIndex]!.question.answer
                    : null,
            roundScores:
                state.phase == GamePhase.RoundResult
                    ? state.rounds[state.currentRoundIndex]!.answers
                    : null,
        };
        return clientState;
    }
}
