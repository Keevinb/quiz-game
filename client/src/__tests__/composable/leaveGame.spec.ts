import { isLeaving, useLeaveGame } from "@/composables/leaveGame";
import { api } from "@/services/api";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();
const mockRequire = vi.fn();

vi.mock("vue-router", () => ({
    useRouter: () => ({ push: mockPush }),
}));

vi.mock("primevue", () => ({
    useConfirm: () => ({ require: mockRequire }),
}));

vi.mock("@/services/api", () => ({
    api: { post: vi.fn() },
}));

const mockPost = api.post as ReturnType<typeof vi.fn>;

vi.mock("@/stores/state", () => ({
    gameState: { value: { code: "1111" } },
    setDefaultState: vi.fn(),
}));

describe("useLeaveGame", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        isLeaving.value = false;
    });

    it("shows ConfirmDialog when called without skipConfirm", async () => {
        const leaveGame = useLeaveGame();
        leaveGame();

        expect(mockRequire).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                message: "Are you sure you want to leave?",
                header: "Leave game",
            }),
        );
    });

    it("calls api and navigates to home view when skipConfirm is true", async () => {
        mockPost.mockResolvedValueOnce({});
        const leaveGame = useLeaveGame();

        leaveGame({ skipConfirm: true });
        await flushPromises();

        expect(mockPost).toHaveBeenCalledWith("/game/leave/1111");
        expect(mockPush).toHaveBeenCalledWith("/");
        expect(isLeaving.value).toBe(true);
    });

    it("navigates to home view even if api call returns error", async () => {
        mockPost.mockResolvedValueOnce(new Error());
        const leaveGame = useLeaveGame();

        leaveGame({ skipConfirm: true });
        await flushPromises();

        expect(mockPush).toHaveBeenCalledWith("/");
    });

    it("calls api and navigates to home view when accept button is clicked in ConfirmDialog", async () => {
        mockPost.mockResolvedValueOnce({});
        const leaveGame = useLeaveGame();

        leaveGame();

        // get and call the accept function postLeave
        const acceptFunction = mockRequire.mock.calls[0]![0].accept;
        acceptFunction();
        await flushPromises();

        expect(mockPost).toHaveBeenCalledWith("/game/leave/1111");
        expect(mockPush).toHaveBeenCalledWith("/");
    });
});
