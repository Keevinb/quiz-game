import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach } from "vitest";
import GameCode from "@/components/lobby/GameCode.vue";
import { toastEvent } from "@/stores/toast";

describe("GameCode.vue", () => {
    // Mocking the clipboard
    beforeEach(() => {
        vi.useFakeTimers();
        Object.assign(navigator, {
            clipboard: {
                writeText: vi.fn().mockImplementation(() => Promise.resolve()),
            },
        });
    });

    it("renders the code correctly", () => {
        const wrapper = mount(GameCode, { props: { code: "1234" } });
        expect(wrapper.text()).toContain("1234");
        expect(wrapper.find("i").classes()).toContain("pi-clone");
    });

    it("copies the joinURL on click", async () => {
        const code = "1234";
        const wrapper = mount(GameCode, { props: { code } });

        await wrapper.find("span").trigger("click");

        // Verify clipboard API was called
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
            window.location.origin + `/join/${code}`,
        );
    });

    it("shows check icon after copying", async () => {
        const wrapper = mount(GameCode, { props: { code: "1234" } });

        await wrapper.find("span").trigger("click");

        expect(wrapper.find("i").classes()).toContain("pi-check-square");
    });

    it("resets to clone icon after 3000ms", async () => {
        const wrapper = mount(GameCode, { props: { code: "1234" } });

        await wrapper.find("span").trigger("click");
        expect(wrapper.find("i").classes()).toContain("pi-check-square");

        // Advance time forward
        vi.advanceTimersByTime(3000);

        // Wait for re-render after the timer update
        await wrapper.vm.$nextTick();

        expect(wrapper.find("i").classes()).toContain("pi-clone");
    });

    // Error path
    it("shows toast if copying fails", async () => {
        // Mock a failure
        navigator.clipboard.writeText = vi.fn().mockRejectedValue(new Error());

        const wrapper = mount(GameCode, { props: { code: "1234" } });
        await wrapper.find("span").trigger("click");

        expect(toastEvent.value).toEqual({
            severity: "warn",
            summary: "Warning",
            detail: "Failed to copy code",
        });
    });
});
