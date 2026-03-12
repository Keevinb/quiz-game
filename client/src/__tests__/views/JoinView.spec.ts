import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import JoinView from "@/views/JoinView.vue";
import { api } from "@/services/api";
import { joinRoom } from "@/services/socket";
import { gameState, yourPlayerId } from "@/stores/state";
import router from "@/router";

// 1. Mock External Services
vi.mock("@/services/api", () => ({
    api: { post: vi.fn() },
}));

vi.mock("@/services/socket", () => ({
    joinRoom: vi.fn(),
}));

vi.mock("@/router", () => ({
    default: { push: vi.fn() },
}));

// 2. Mock useRoute from vue-router
vi.mock("vue-router", () => ({
    useRoute: () => ({
        params: { code: "1234" },
    }),
}));

// 3. Mock Global Stores (Manual Ref Pattern)
vi.mock("@/stores/state", () => ({
    yourPlayerId: { value: "", __v_isRef: true },
    gameState: { value: null, __v_isRef: true },
}));

describe("JoinView.vue", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders the NameDialog by default", () => {
        const wrapper = mount(JoinView);

        const dialog = wrapper.findComponent({ name: "NameDialog" });
        expect(dialog.exists()).toBe(true);
        expect(dialog.props("modelValue")).toBe(true);
    });

    it("successfully joins a room and redirects to lobby", async () => {
        // Mock successful API response
        const mockResponse = {
            status: 200,
            statusText: "OK",
            data: {
                playerId: "player-123",
                clientState: {
                    code: "1234",
                    players: [{ id: "player-123", name: "Kevin", score: 0 }],
                    status: "lobby",
                },
            },
        };
        (api.post as Mock).mockResolvedValue(mockResponse);

        const wrapper = mount(JoinView);

        // Simulate NameDialog emitting the 'submit' event
        const nameDialog = wrapper.findComponent({ name: "NameDialog" });
        await nameDialog.vm.$emit("submit", "Kevin");

        expect(api.post).toHaveBeenCalledWith("/game/join/1234", { playerName: "Kevin" });

        // Check Store updates
        expect(yourPlayerId.value).toBe("player-123");
        expect(gameState.value).toEqual(mockResponse.data.clientState);

        // Check Socket join
        expect(joinRoom).toHaveBeenCalledWith("1234", "player-123");

        // Check Router navigation
        expect(router.push).toHaveBeenCalledWith("/lobby/1234");
    });
});
