import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import ResultPhase from "@/components/game/ResultsPhase.vue";
import { GameMode, GamePhase, PlayerStatus } from "@shared/game/model";
import { api } from "@/services/api";
import type { QuizResults } from "@shared/game/quiz";

// Mock Dependencies
vi.mock("@/services/api", () => ({
    api: { post: vi.fn() },
}));

vi.mock("vue-router", () => ({
    useRoute: () => ({ params: { code: "1234" } }),
}));

vi.mock("@/stores/state", () => ({
    // Mocking yourPlayerId and isHost as a Ref-like object for consistency
    yourPlayerId: {
        value: "p1",
        __v_isRef: true,
    },
    isHost: {
        value: true,
        __v_isRef: true,
    },
    isPlayer: {
        value: false,
        __v__isRef: true,
    },
}));

describe("ResultPhase.vue", () => {
    const mockState: QuizResults = {
        currentRoundIndex: 0,
        settings: { roundCount: 10, roundDurationSeconds: 30 },
        currentQuestion: "how many yada yada?",
        correctAnswer: 5,
        roundAnswers: {
            p1: 14, // Diff: 9 (Emerald)
            p2: 16, // Diff: 11 (Yellow)
            p3: 96, // Diff: 91 (Red)
        },
        players: [
            { id: "p1", name: "Alice", score: 100, status: PlayerStatus.Playing },
            { id: "p2", name: "Bob", score: 80, status: PlayerStatus.Playing },
            { id: "p3", name: "Charlie", score: 50, status: PlayerStatus.Playing },
        ],
        phase: GamePhase.RoundResult as const,
        roundScores: { p1: 100, p2: 80, p3: 50 },
        mode: GameMode.Quiz,
        code: "1234",
    };

    beforeEach(() => {
        vi.useFakeTimers();
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("sorts players by how close their answer is to the correct one", () => {
        const wrapper = mount(ResultPhase, { props: { state: mockState } });

        // playerAnswers computed logic:
        // Alice is 9 away. Bob is 11 away. Charlie is 91 away.
        const players = wrapper.findAll("div#players-answered");
        expect(players[0]?.text()).toContain("Alice");
        expect(players[1]?.text()).toContain("Bob");
        expect(players[2]?.text()).toContain("Charlie");
    });

    it("applies correct CSS classes based on answer accuracy", () => {
        const wrapper = mount(ResultPhase, { props: { state: mockState } });

        const players = wrapper.findAll("div#players-answered");
        // Alice is 9 away (<= 10) -> emerald
        const aliceScore = players[0]!.find(".text-emerald-400");
        expect(aliceScore.text()).toContain("14");

        // Bob is 11 away (<= 20) -> yellow
        const bobScore = players[1]!.find(".text-yellow-400");
        expect(bobScore.text()).toContain("16");

        //Charlie is 91 away (>40) -> red
        const charlieScore = players[2]!.find(".text-red-400");
        expect(charlieScore.text()).toContain("96");
    });

    it("staggers the reveal of player answers using timers", async () => {
        const wrapper = mount(ResultPhase, { props: { state: mockState } });

        // Initially 0 visible
        expect(wrapper.findAll(".opacity-100").length).toBe(0);

        // Advance past the first delay (300ms)
        vi.advanceTimersByTime(400);
        await wrapper.vm.$nextTick();
        expect(wrapper.findAll(".opacity-100").length).toBe(1);

        // Advance to reveal all (3 players)
        vi.runAllTimers();
        await wrapper.vm.$nextTick();
        expect(wrapper.findAll(".opacity-100").length).toBe(3);
    });

    it("shows the 'Next Round' button only when animations finish and user is host", async () => {
        const wrapper = mount(ResultPhase, { props: { state: mockState } });

        // Button shouldn't be there yet
        expect(wrapper.findComponent("button").exists()).toBe(false);

        // Finish animations
        vi.runAllTimers();
        await wrapper.vm.$nextTick();

        const button = wrapper.findComponent("button");
        expect(button.exists()).toBe(true);
        expect(button.text()).toBe("Next Round");
    });

    it("calls api.nextRound when button is clicked", async () => {
        const wrapper = mount(ResultPhase, { props: { state: mockState } });

        vi.runAllTimers();
        await wrapper.vm.$nextTick();

        await wrapper.findComponent("button").trigger("click");

        expect(api.post).toHaveBeenCalledWith("/game/next-round/1234");
    });

    it("hides the 'Next Round' button if the user is not the host", async () => {
        // Change mock state for this specific test
        const { isHost } = await import("@/stores/state");
        isHost.value = false;

        const wrapper = mount(ResultPhase, { props: { state: mockState } });

        vi.runAllTimers();
        await wrapper.vm.$nextTick();

        expect(wrapper.findComponent("button").exists()).toBe(false);
    });
});
