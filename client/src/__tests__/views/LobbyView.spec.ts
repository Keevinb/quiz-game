import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach } from "vitest";
import LobbyView from "@/views/LobbyView.vue";
import { api } from "@/services/api";
import { gameState, isHostPlayer } from "@/stores/state";
import { ref } from "vue";
import { GameMode } from "@shared/game/model";
import { isLeaving } from "@/composables/leaveGame";
import router from "@/router";

// Mock API and Router
vi.mock("@/services/api", () => ({
    api: { post: vi.fn().mockResolvedValue({ status: 200 }) },
}));

// Mock leavegame
const mockLeaveGame = vi.fn(() => router.push("/"))

vi.mock("@/composables/leaveGame", () => ({
    isLeaving: { value: false, __v_isRef: true },
    useLeaveGame: () => mockLeaveGame,
}));

// Mock isMobile composable
vi.mock("@/composables/isMobile", () => ({
    useIsMobile: vi.fn(() => ref(false)),
}));

// Mock global stores (Manual Ref Pattern)
vi.mock("@/stores/state", () => ({
    gameState: {
        value: {
            code: "1234",
            phase: "lobby",
            mode: "quiz",
            settings: { roundCount: 10, roundDurationSeconds: 30 },
            players: [{ id: "1", name: "Host", score: 0 }],
        },
        __v_isRef: true,
    },
    yourPlayerId: { value: "1", __v_isRef: true },
    isHost: { value: true, __v_isRef: true },
    isHostPlayer: { value: true, __v_isRef: true },
}));

describe("LobbyView.vue", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders all components", () => {
        const wrapper = mount(LobbyView);

        expect(wrapper.findComponent({ name: "GameCode" }).exists()).toBe(true);
        expect(wrapper.findComponent({ name: "QRCode" }).exists()).toBe(true);
        expect(wrapper.findComponent({ name: "GameSettings" }).exists()).toBe(true);
        expect(wrapper.findComponent({ name: "PlayerList" }).exists()).toBe(true);

        const buttons = wrapper.findAll("button");
        expect(buttons[0]?.text()).toEqual("Start Game");
        expect(buttons[1]?.text()).toEqual("Leave");
    });

    it("calls startGame API when the Start button is clicked", async () => {
        const wrapper = mount(LobbyView);

        const startBtn = wrapper.findAll("button").find((b) => b.text().includes("Start"));
        await startBtn?.trigger("click");

        expect(api.post).toHaveBeenCalledWith("/game/start/1234");
    });

    it("updates settings via API when GameSettings emits an update", async () => {
        const wrapper = mount(LobbyView);

        const settings = wrapper.findComponent({ name: "GameSettings" });

        // Simulate GameSettings changing the round count
        gameState.value.settings.roundCount = 15;
        await settings.vm.$emit("update:questions", gameState.value.settings.roundCount);

        expect(api.post).toHaveBeenCalledWith("/game/settings/1234", {
            mode: GameMode.Quiz,
            settings: { roundCount: 15, roundDurationSeconds: 30 },
        });
    });

    it("toggles showNameDialog when clicking the user icon (Presenter to Player)", async () => {
        isHostPlayer.value = false; // Start as presenter
        const wrapper = mount(LobbyView);

        const userIcon = wrapper.find(".pi-user");
        await userIcon.trigger("click");

        // Check if the modelValue is true => NameDialog is visible
        expect(wrapper.findComponent({ name: "NameDialog" }).props("modelValue")).toBe(true);
    });

    it("submit preseter name calls API when NameDialog emits submit event", async () => {
        isHostPlayer.value = false; // Start as presenter
        const wrapper = mount(LobbyView);

        const nameDialog = wrapper.findComponent({ name: "NameDialog" });
        await nameDialog.vm.$emit("submit", "Test Name");

        expect(api.post).toHaveBeenCalledWith("/game/host-player/1234", {
            name: "Test Name",
        });
        // Correctly changes state of isHostPlayer to true
        expect(isHostPlayer.value).toBe(true);
    });

    it("calls switchToPresenter when clicking the desktop icon", async () => {
        isHostPlayer.value = true; // Start as player
        const wrapper = mount(LobbyView);

        const desktopIcon = wrapper.find(".pi-desktop");
        await desktopIcon.trigger("click");

        expect(api.post).toHaveBeenCalledWith("/game/host-presenter/1234");
        expect(isHostPlayer.value).toBe(false);
    });

    it("opens the QR Code dialog when the small QR code is clicked", async () => {
        const wrapper = mount(LobbyView);

        const dialogClosed = wrapper.find("div.p-dialog");
        expect(dialogClosed.exists()).toBe(false);

        await wrapper.findComponent({ name: "QRCode" }).trigger("click");

        const dialogOpen = wrapper.find("div.p-dialog");
        expect(dialogOpen.exists()).toBe(true);
    });

    it("calls leaveGame when the Leave button is clicked", async () => {
        const wrapper = mount(LobbyView);

        const leaveBtn = wrapper.findAll("button").find((b) => b.text().includes("Leave"));
        await leaveBtn?.trigger("click");

        expect(mockLeaveGame).toHaveBeenCalled();
    });
});

describe("LobbyView Router Guard Integration", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        isLeaving.value = false;
    });

    it("blocks navigation to Home and calls leaveGame", async () => {
        const wrapper = mount(LobbyView);
        // MANUALLY BYPASS MIDDLEWARE:
        // We push to '/' first so the next move isnt from START_LOCATION
        await router.push("/");
        await router.isReady();
        // Now move to the lobby. The middleware will let this pass
        await router.push("/lobby/1234");
        await router.isReady();

        const leaveBtn = wrapper.findAll("button").find((b) => b.text().includes("Leave"));
        await leaveBtn?.trigger("click");

        expect(router.currentRoute.value.path).toBe("/lobby/1234");
        expect(mockLeaveGame).toHaveBeenCalled();
    });

    it("allows navigation if we are moving to the game", async () => {
        await router.push("/lobby/1234");
        await router.isReady();

        mount(LobbyView);
        // Mocking start game since this is done through socket event
        await router.push("/game/1234");
        await router.isReady();

        // Navigation allowed
        expect(router.currentRoute.value.path).toBe("/game/1234");
        expect(mockLeaveGame).not.toHaveBeenCalled();
    });

    it("allows navigation if isLeaving is already true", async () => {
        await router.push("/lobby/1234");
        await router.isReady();

        // Simulate that user already confirmed leaving
        isLeaving.value = true;

        mount(LobbyView);

        await router.push("/");
        await router.isReady();

        // Navigation allowed because isLeaving was true
        expect(router.currentRoute.value.path).toBe("/");
    });
});
