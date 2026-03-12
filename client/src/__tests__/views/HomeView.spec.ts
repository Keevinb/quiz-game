import { flushPromises, mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import HomeView from "@/views/HomeView.vue";
import { api } from "@/services/api";
import { joinRoom } from "@/services/socket";
import router from "@/router";
import { gameState, isHost, isHostPlayer, yourPlayerId } from "@/stores/state";
import { ref } from "vue";

// Mock External Services
vi.mock("@/services/api", () => ({
    api: { post: vi.fn() },
}));

vi.mock("@/services/socket", () => ({
    joinRoom: vi.fn(),
}));

vi.mock("@/router", () => ({
    default: { push: vi.fn() },
}));

// Mock Composables
const mockIsMobile = ref(false);
vi.mock("@/composables/isMobile", () => ({
    useIsMobile: () => mockIsMobile,
}));

// Mock Global Stores (Manual Ref Pattern)
vi.mock("@/stores/state", () => ({
    gameState: { value: { code: "" }, __v_isRef: true },
    isHost: { value: false, __v_isRef: true },
    isHostPlayer: { value: false, __v_isRef: true },
    yourPlayerId: { value: "", __v_isRef: true },
}));

describe("HomeView.vue", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockIsMobile.value = false;
        isHost.value = false;
        isHostPlayer.value = false;
    });

    it("renders main title and buttons", () => {
        const wrapper = mount(HomeView);
        expect(wrapper.text()).toContain("Quizly");
        expect(wrapper.text()).toContain("How it works");
        const buttons = wrapper.findAll("button");
        const createBtn = buttons.find((b) => b.text().includes("Create Game"));
        const joinBtn = buttons.find((b) => b.text().includes("Join Game"));
        expect(createBtn?.exists()).toBe(true);
        expect(joinBtn?.exists()).toBe(true);
    });

    it("creates game as presenter on desktop", async () => {
        // Mock API response for game creation
        (api.post as Mock).mockResolvedValue({
            data: { code: "1234", hostId: "host-123" }
        });

        const wrapper = mount(HomeView);

        // Click "Create Game"
        await wrapper.findAll('button').find((b) => b.text().includes("Create Game"))?.trigger("click");

        expect(api.post).toHaveBeenCalledWith("game/create");
        expect(gameState.value.code).toBe("1234");
        expect(isHost.value).toBe(true);
        expect(isHostPlayer.value).toBe(false); // Should stay false on desktop
        expect(router.push).toHaveBeenCalledWith("/lobby/1234");
    });

    it("opens NameDialog when creating game on mobile", async () => {
        mockIsMobile.value = true;
        const wrapper = mount(HomeView);

        await wrapper.findAll('button').find((b) => b.text().includes("Create Game"))?.trigger("click");

        // Should not call API immediately
        expect(api.post).not.toHaveBeenCalled();
        // Should show NameDialog
        expect(wrapper.findComponent({ name: "NameDialog" }).props("modelValue")).toBe(true);
    });

    it("creates game as player after NameDialog submission (Mobile flow)", async () => {
        (api.post as Mock).mockResolvedValue({
            data: { code: "1234", hostId: "host-mobile" }
        });

        const wrapper = mount(HomeView);

        // Simulate NameDialog @submit
        const nameDialog = wrapper.findComponent({ name: "NameDialog" });
        await nameDialog.vm.$emit("submit", "Mobile Host Name");
        
        await flushPromises();

        expect(api.post).toHaveBeenCalledWith("game/create");
        expect(joinRoom).toHaveBeenCalledWith("1234", "host-mobile");
        expect(api.post).toHaveBeenCalledWith("/game/host-player/1234", { name: "Mobile Host Name" });
        expect(isHostPlayer.value).toBe(true);
        expect(gameState.value.code).toBe("1234");
        expect(router.push).toHaveBeenCalledWith("/lobby/1234");
    });

    it("opens JoinDialog when Join button is clicked", async () => {
        const wrapper = mount(HomeView);

        await wrapper.findAll('button').find((b) => b.text().includes("Join Game"))?.trigger("click");
        expect(wrapper.findComponent({ name: "JoinDialog" }).props("modelValue")).toBe(true);
    });

    it("joins a game via JoinDialog emission", async () => {
        (api.post as Mock).mockResolvedValue({
            data: { 
                playerId: "p-join", 
                clientState: { code: "1234", status: "lobby" } 
            }
        });

        const wrapper = mount(HomeView);

        const joinDialog = wrapper.findComponent({ name: "JoinDialog" });
        await joinDialog.vm.$emit("join", "Joiner Name", "1234");

        expect(api.post).toHaveBeenCalledWith("game/join/1234", { playerName: "Joiner Name" });
        expect(yourPlayerId.value).toBe("p-join");
        expect(gameState.value.code).toBe("1234");
        expect(router.push).toHaveBeenCalledWith("/lobby/1234");
    });
});