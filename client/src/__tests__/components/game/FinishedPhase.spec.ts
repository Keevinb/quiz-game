import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import FinishedPhase from "@/components/game/FinishedPhase.vue";
import { api } from "@/services/api";
import { gameState } from "@/stores/state";
import { GameMode, GamePhase, PlayerStatus, type Player } from "@shared/game/model";
import { DEFAULT_DURATION, DEFAULT_ROUNDS } from "@shared/constants";

//Prefix variables with 'vi_' so they can be used inside the hoisted mocks
const vi_mockPush = vi.fn();
const vi_mockLeaveGame = vi.fn();

vi.mock("@/services/api", () => ({
    api: { post: vi.fn() },
}));

vi.mock("vue-router", () => ({
    useRoute: () => ({ params: { code: "1234" } }),
    useRouter: () => ({ push: vi_mockPush }),
}));

vi.mock("@/stores/state", () => ({
    gameState: {
        value: {
            currentRoundIndex: 1, //Doesnt matter what value this has.
        },
    },
}));

vi.mock("@/composables/leaveGame", () => {
    return {
        useLeaveGame: () => vi_mockLeaveGame,
        isLeaving: { value: false },
    };
});

describe("FinishedPhase.vue", () => {
    const mockPlayers: Player[] = [
        { id: "1", name: "Winner", score: 10, status: PlayerStatus.Playing },
        { id: "2", name: "Second", score: 20, status: PlayerStatus.Playing },
        { id: "3", name: "Third", score: 30, status: PlayerStatus.Playing },
        { id: "4", name: "Fourth", score: 40, status: PlayerStatus.Playing },
        { id: "5", name: "Waiting in lobby", score: 0, status: PlayerStatus.Lobby },
    ];

    const defaultProps = {
        state: {
            players: mockPlayers,
            phase: GamePhase.Finished as const,
            code: "1234",
            mode: GameMode.Quiz,
            currentRoundIndex: DEFAULT_ROUNDS,
            settings: {
                roundCount: DEFAULT_ROUNDS,
                roundDurationSeconds: DEFAULT_DURATION,
            },
        },
    };

    beforeEach(() => {
        vi.useFakeTimers();
        vi.clearAllMocks();
        // Reset the store value before each test
        gameState.value.currentRoundIndex = DEFAULT_ROUNDS;
    });

    it("Displays all players and their scores", () => {
        const wrapper = mount(FinishedPhase, { props: defaultProps });
        expect(wrapper.text()).toContain("Winner");
        expect(wrapper.text()).toContain("10");
        expect(wrapper.text()).toContain("Second");
        expect(wrapper.text()).toContain("20");
        expect(wrapper.text()).toContain("Third");
        expect(wrapper.text()).toContain("30");
        expect(wrapper.text()).toContain("Fourth");
        expect(wrapper.text()).toContain("40");
    });

    it("Displays the podium correctly", () => {
        const wrapper = mount(FinishedPhase, { props: defaultProps });
        const first = wrapper.find("div#first-place");
        const second = wrapper.find("div#second-place");
        const third = wrapper.find("div#third-place");

        expect(first.text()).toContain("Winner");
        expect(first.text()).toContain("10");
        expect(second.text()).toContain("Second");
        expect(second.text()).toContain("20");
        expect(third.text()).toContain("Third");
        expect(third.text()).toContain("30");
    });

    it("filters out players who are not 'Playing'", () => {
        const wrapper = mount(FinishedPhase, { props: defaultProps });
        expect(wrapper.text()).not.toContain("Waiting in lobby");
    });

    it("reveals the 'Play again' button after timer has passed", async () => {
        const wrapper = mount(FinishedPhase, { props: defaultProps });
        expect(wrapper.find("button").exists()).toBe(false);

        // Advance beyond all timers.
        vi.advanceTimersByTime(3000);
        await wrapper.vm.$nextTick();

        expect(wrapper.find("button").exists()).toBe(true);
    });

    it("calls play-again API and updates state on button click", async () => {
        (api.post as Mock).mockResolvedValueOnce({ status: 204 });
        const wrapper = mount(FinishedPhase, { props: defaultProps });

        vi.runAllTimers();
        await wrapper.vm.$nextTick();

        const button = wrapper.find("button");
        await button.trigger("click");

        expect(api.post).toHaveBeenCalledWith("/game/play-again/1234");
        expect(gameState.value.currentRoundIndex).toBe(0);
        expect(vi_mockPush).toHaveBeenCalledWith("/lobby/1234");
    });

    it("calls leaveGame with skipConfirm when Home button is clicked", async () => {
        const wrapper = mount(FinishedPhase, { props: defaultProps });

        vi.runAllTimers();
        await wrapper.vm.$nextTick();

        const buttons = wrapper.findAll("button");
        const homeButton = buttons.find((b) => b.text() === "Home");
        await homeButton!.trigger("click");

        expect(vi_mockLeaveGame).toHaveBeenCalledWith({ skipConfirm: true });
    });

    //Error path
    it("redirects to home if play-again fails", async () => {
        (api.post as Mock).mockRejectedValueOnce(new Error("Network Error"));
        const wrapper = mount(FinishedPhase, { props: defaultProps });

        vi.runAllTimers();
        await wrapper.vm.$nextTick();

        const buttons = wrapper.findAll("button");
        const playAgainButton = buttons.find((b) => b.text() === "Play Again");
        await playAgainButton!.trigger("click");

        expect(vi_mockPush).toHaveBeenCalledWith("/");
    });
});
