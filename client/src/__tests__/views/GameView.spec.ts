import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach } from "vitest";
import GameView from "@/views/GameView.vue";
import { GamePhase } from "@shared/game/model";
import { gameState } from "@/stores/state";
import { isLeaving } from "@/composables/leaveGame";
import router from "@/router";

// Mock leavegame
const mockLeaveGame = vi.fn();

vi.mock("@/composables/leaveGame", () => ({
    isLeaving: { value: false, __v_isRef: true },
    useLeaveGame: () => mockLeaveGame,
}));

vi.mock("@/stores/state", () => ({
    gameState: {
        value: {
            phase: "playing",
            code: "1234",
            settings: { roundCount: 10, roundDurationSeconds: 30 },
            players: [{ id: "1", name: "Host", score: 0 }],
            currentQuestion: "current question",
            endsAt: Date.now() + 60000,
            currentRoundIndex: 1,
        },
        __v_isRef: true,
    },
    yourPlayerId: { value: "1", __v_isRef: true },
    isHost: { value: true, __v_isRef: true },
    isPlayer: { value: false, __v_isRef: true },
    isHostPlayer: { value: true, __v_isRef: true },
    answeredPlayers: { value: new Set(), __v_isRef: true },
}));

describe("GameView.vue", () => {
    beforeEach(async () => {
        vi.clearAllMocks();
        isLeaving.value = false;

        // Move to game path initially to bypass START_LOCATION logic
        await router.push("/");
        await router.isReady();
        await router.push("/game/1234");
        await router.isReady();
    });

    it("renders PlayingPhase when phase is Playing", async () => {
        gameState.value.phase = GamePhase.Playing;
        const wrapper = mount(GameView);

        expect(wrapper.findComponent({ name: "PlayingPhase" }).exists()).toBe(true);
        expect(wrapper.findComponent({ name: "ResultsPhase" }).exists()).toBe(false);
        expect(wrapper.findComponent({ name: "FinishedPhase" }).exists()).toBe(false);
    });

    it("renders ResultsPhase when phase is RoundResult", async () => {
        gameState.value.phase = GamePhase.RoundResult;
        const wrapper = mount(GameView);

        expect(wrapper.findComponent({ name: "PlayingPhase" }).exists()).toBe(false);
        expect(wrapper.findComponent({ name: "ResultsPhase" }).exists()).toBe(true);
        expect(wrapper.findComponent({ name: "FinishedPhase" }).exists()).toBe(false);
    });

    it("renders FinishedPhase when phase is Finished", async () => {
        gameState.value.phase = GamePhase.Finished;
        const wrapper = mount(GameView);

        expect(wrapper.findComponent({ name: "PlayingPhase" }).exists()).toBe(false);
        expect(wrapper.findComponent({ name: "ResultsPhase" }).exists()).toBe(false);
        expect(wrapper.findComponent({ name: "FinishedPhase" }).exists()).toBe(true);
    });
});

describe("GameView Router Guard Integration", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        isLeaving.value = false;
    });

    it("successfully covers all branches of the navigation guard", async () => {
        const wrapper = mount(GameView);
        // Access the exposed function from the wrapper
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const guard = (wrapper.vm as any).handleNavigationGuard;
        const next = vi.fn();

        // Already leaving (Allowed)
        isLeaving.value = true;
        guard({ path: "/" }, {}, next);
        expect(next).toHaveBeenCalledWith();

        // Moving to lobby (Blocked)
        next.mockClear();
        isLeaving.value = false;
        guard({ path: "/lobby/1234" }, {}, next);
        expect(next).toHaveBeenCalledWith(false);
        expect(mockLeaveGame).toHaveBeenCalled();

        // Moving elsewhere (Blocked)
        next.mockClear();
        guard({ path: "/home" }, {}, next);
        expect(next).toHaveBeenCalledWith(false);
        expect(mockLeaveGame).toHaveBeenCalled();
    });
});
