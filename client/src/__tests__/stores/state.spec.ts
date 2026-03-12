import { DEFAULT_GAME_STATE, gameState, setDefaultState } from "@/stores/state";
import { DEFAULT_DURATION, DEFAULT_ROUNDS } from "@shared/constants";
import { GameMode, GamePhase, PlayerStatus } from "@shared/game/model";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("set Default state", () => {
    beforeEach(() => {
        gameState.value = {
            mode: GameMode.Quiz,
            phase: GamePhase.Lobby,
            code: "2222",
            players: [{ id: "1", name: "fred", score: 1, status: PlayerStatus.Lobby }],
            currentRoundIndex: 5,
            settings: {
                roundCount: DEFAULT_ROUNDS + 5,
                roundDurationSeconds: DEFAULT_DURATION + 15,
            },
        };
    });

    it("setDefaultState resets state to default", () => {
        setDefaultState();

        expect(gameState.value).toStrictEqual(DEFAULT_GAME_STATE);
    });
});
