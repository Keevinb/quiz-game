import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import router from "@/router/index"; // Adjust path to your router file
import { api } from "@/services/api";
import { joinRoom } from "@/services/socket";
import { yourPlayerId, isHost } from "@/stores/state";
import { createRouter, createWebHistory } from "vue-router";

// 1. Mock External Services
vi.mock("@/services/api", () => ({
    api: {
        get: vi.fn(),
        post: vi.fn(),
    },
}));

vi.mock("@/services/socket", () => ({
    joinRoom: vi.fn(),
}));

// 2. Mock Global Stores using your working manual Ref pattern
vi.mock("@/stores/state", () => ({
    yourPlayerId: { value: "", __v_isRef: true },
    gameState: { value: null, __v_isRef: true },
    isHost: { value: false, __v_isRef: true },
    isHostPlayer: { value: false, __v_isRef: true },
    hasAnswered: { value: false, __v_isRef: true },
    answeredPlayers: { value: new Set(), __v_isRef: true },
}));

let resetRouter = router;

describe("Router Guards", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("reconnectLobby guard", () => {
        beforeEach(async () => {
            //Need to reset router in order to mock an initial load/refresh
            resetRouter = createRouter({
                history: createWebHistory(),
                routes: router.options.routes,
            });
        });

        it("should reconnect if initial load with valid code", async () => {
            // Mock successful response
            (api.post as Mock).mockResolvedValue({
                status: 200,
                data: {
                    playerId: "p1",
                    isHost: true,
                    isHostPlayer: true,
                    clientState: { status: "lobby" },
                },
            });

            // Simulate navigation from START_LOCATION (Page Refresh)
            await resetRouter.push("/lobby/1234");

            expect(api.post).toHaveBeenCalledWith("/game/rejoin-lobby/1234");
            expect(joinRoom).toHaveBeenCalledWith("1234", "p1");
            expect(yourPlayerId.value).toBe("p1");
            expect(isHost.value).toBe(true);
        });

        it("should redirect to home if rejoin fails", async () => {
            (api.post as Mock).mockRejectedValue({ status: 400 }); // mock failed rejoin attempt
            //Need to reset router in order to mock an initial load/refresh

            await resetRouter.push("/lobby/9999");

            expect(api.post).toHaveBeenCalledWith("/game/rejoin-lobby/9999");
            expect(resetRouter.currentRoute.value.path).toBe("/");
        });
    });
    describe("reconnectGame guard", () => {
        beforeEach(() => {
            resetRouter = createRouter({
                history: createWebHistory(),
                routes: router.options.routes,
            });
        });

        it("should reconnect if initial load with valid code", async () => {
            // Mock successful response
            (api.post as Mock).mockResolvedValue({
                status: 200,
                data: {
                    playerId: "p1",
                    isHost: true,
                    isHostPlayer: true,
                    clientState: { status: "game" },
                },
            });

            // Simulate navigation from START_LOCATION (Page Refresh)
            await resetRouter.push("/game/1234");

            expect(api.post).toHaveBeenCalledWith("/game/rejoin-game/1234");
            expect(joinRoom).toHaveBeenCalledWith("1234", "p1");
            expect(yourPlayerId.value).toBe("p1");
            expect(isHost.value).toBe(true);
        });

        it("should redirect to home if rejoin fails", async () => {
            (api.post as Mock).mockRejectedValue({ status: 400 }); // mock failed rejoin attempt

            await resetRouter.push("/game/9999");
            expect(api.post).toHaveBeenCalledWith("/game/rejoin-game/9999");
            expect(resetRouter.currentRoute.value.path).toBe("/");
        });
    });

    describe("adminAuthentication guard", () => {
        beforeEach(async () => {
            resetRouter = createRouter({
                history: createWebHistory(),
                routes: router.options.routes,
            });
        });
        it("should allow navigation if admin is verified", async () => {
            (api.post as Mock).mockResolvedValue({ status: 204 });

            await resetRouter.push("/admin");

            expect(resetRouter.currentRoute.value.path).toBe("/admin");
        });

        it("should redirect to login if admin verification fails", async () => {
            (api.post as Mock).mockResolvedValue({ status: 401 });

            await resetRouter.push("/admin");

            expect(resetRouter.currentRoute.value.path).toBe("/login");
        });

        it("unkown error from API endpoint", async () => {
            (api.post as Mock).mockRejectedValue(new Error());

            await resetRouter.push("/admin");

            expect(resetRouter.currentRoute.value.path).toBe("/login");
        });
    });

    describe("isAdminLoggedIn guard", () => {
        beforeEach(async () => {
            resetRouter = createRouter({
                history: createWebHistory(),
                routes: router.options.routes,
            });
        });
        it("should redirect to admin dashboard if already logged in", async () => {
            (api.get as Mock).mockResolvedValue({
                status: 200,
                data: true,
            });

            await resetRouter.push("/login");

            expect(resetRouter.currentRoute.value.path).toBe("/admin");
        });

        it("should allow login page if not logged in", async () => {
            (api.get as Mock).mockResolvedValue({
                status: 200,
                data: false,
            });

            await resetRouter.push("/login");

            expect(resetRouter.currentRoute.value.path).toBe("/login");
        });

        it("unkown error from API endpoint", async () => {
            (api.get as Mock).mockRejectedValue({ status: 500 });

            await resetRouter.push("/login");

            expect(resetRouter.currentRoute.value.path).toBe("/login");
        });
    });
});
