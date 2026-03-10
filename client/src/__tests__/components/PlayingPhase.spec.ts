import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import PlayingPhase from "@/components/game/PlayingPhase.vue";
import { PlayerStatus, GamePhase, GameMode } from "@shared/game/model";
import { answeredPlayers } from "@/stores/state";
import { api } from "@/services/api";

// 1. Mock the API and Router
vi.mock("@/services/api", () => ({
    api: { post: vi.fn() },
}));

vi.mock("vue-router", () => ({
    useRoute: () => ({ params: { code: "1234" } }),
}));

// Mock the Global Store
// Note: We mock answeredPlayers as refs so we can change them per test
vi.mock("@/stores/state", async () => {
    const { reactive } = await import("vue");
    const set = new Set<string>();

    return {
        answeredPlayers: {
            // Vue's reactive() helper makes Set methods (add, delete) trackable
            value: reactive(set),
            __v_isRef: true,
        },
        yourPlayerId: {
            value: "1",
            __v_isRef: true,
        },
        isPlayer: true,
        isHostPlayer: false,
    };
});

describe("PlayingPhase.vue", () => {
    const futureTime = Date.now() + 30000; // 30 seconds from now

    const mockState = {
        endsAt: futureTime,
        currentRoundIndex: 0,
        currentQuestion: "What is the capital of France?",
        players: [
            { id: "1", name: "Me", score: 0, status: PlayerStatus.Playing },
            { id: "2", name: "Opponent", score: 50, status: PlayerStatus.Playing },
        ],
        settings: { roundCount: 10, roundDurationSeconds: 30 },
        phase: GamePhase.Playing as const,
        mode: GameMode.Quiz,
        code: "GAME123",
    };

    beforeEach(() => {
        vi.useFakeTimers();
        vi.clearAllMocks();
        answeredPlayers.value.clear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("renders the question and timer correctly", () => {
        const wrapper = mount(PlayingPhase, { props: { state: mockState } });

        expect(wrapper.text()).toContain("What is the capital of France?");
        expect(wrapper.text()).toContain("1/10"); // Round display
        expect(wrapper.text()).toContain("30"); // Initial seconds left
    });

    it("updates the timer every 100ms", async () => {
        const wrapper = mount(PlayingPhase, { props: { state: mockState } });

        const timerSpan = wrapper.find("span#timer");

        // Advance time by 5 seconds
        vi.advanceTimersByTime(5000);
        await wrapper.vm.$nextTick();

        expect(timerSpan.text()).not.toContain("30");
        expect(timerSpan.text()).toContain("25");
    });

    it("applies red text and pulse class when less than 15s remain", async () => {
        const expiringState = { ...mockState, endsAt: Date.now() + 10000 };
        const wrapper = mount(PlayingPhase, { props: { state: expiringState } });

        const timerSpan = wrapper.find("span#timer");
        expect(timerSpan.classes()).toContain("text-red-400");
        expect(timerSpan.classes()).toContain("animate-pulse-timer");
    });

    it("shows AnswerControls when player hasn't answered", () => {
        const wrapper = mount(PlayingPhase, { props: { state: mockState } });

        // AnswerControls should be present
        expect(wrapper.findComponent({ name: "AnswerControls" }).exists()).toBe(true);
        // "Waiting for" section should not be present
        expect(wrapper.text()).not.toContain("Waiting for");
    });

    it("switches to 'Waiting' view after player answers", async () => {
        const wrapper = mount(PlayingPhase, { props: { state: mockState } });
        const { answeredPlayers } = await import("@/stores/state");

        // Simulate player answering (updating global state)
        answeredPlayers.value.add("1");
        await wrapper.vm.$nextTick();

        // AnswerControls should disappear
        expect(wrapper.findComponent({ name: "AnswerControls" }).exists()).toBe(false);
        // Progress bar should appear
        expect(wrapper.findComponent({ name: "ProgressBar" }).exists()).toBe(true);
        // Should show other players who haven't answered
        expect(wrapper.text()).toContain("Waiting for");
        expect(wrapper.text()).toContain("Opponent");
    });

    it("sends the correct API request on submit", async () => {
        const wrapper = mount(PlayingPhase, { props: { state: mockState } });

        // Simulate submitevent from AnswerControls
        const controls = wrapper.findComponent({ name: "AnswerControls" });
        await controls.vm.$emit("submit", 2);

        expect(api.post).toHaveBeenCalledWith("/game/submit-answer/1234", {
            answer: 2,
        });
    });
});
