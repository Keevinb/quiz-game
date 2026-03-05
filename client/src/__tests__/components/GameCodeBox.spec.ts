import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach } from "vitest";
import GameCodeBox from "@/components/GameCodeBox.vue"; // Adjust path

describe("GameCodeBox.vue", () => {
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
        const wrapper = mount(GameCodeBox, { props: { code: "1234" } });
        expect(wrapper.text()).toContain("1234");
        expect(wrapper.text()).toContain("Click to copy");
    });

    it("copies the code and shows success message", async () => {
        const code = "1234";
        const wrapper = mount(GameCodeBox, { props: { code } });

        await wrapper.find("span").trigger("click");

        // Verify clipboard API was called
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(code);

        // Verify that the text changed to "Copied!"
        expect(wrapper.text()).toContain("Copied!");
        expect(wrapper.text()).not.toContain("Click to copy");
    });

    it("resets the message after 1500ms", async () => {
        const wrapper = mount(GameCodeBox, { props: { code: "1234" } });

        await wrapper.find("span").trigger("click");
        expect(wrapper.text()).toContain("Copied!");

        // Advance time forward
        vi.advanceTimersByTime(1500);

        // Wait for re-render after the timer update
        await wrapper.vm.$nextTick();

        expect(wrapper.text()).toContain("Click to copy");
        expect(wrapper.text()).not.toContain("Copied!");
    });
    // Error path
    it("alerts the user if copying fails", async () => {
        // Mock a failure
        navigator.clipboard.writeText = vi.fn().mockRejectedValue(new Error());
        const alertMock = vi.spyOn(window, "alert").mockImplementation(() => {});

        const wrapper = mount(GameCodeBox, { props: { code: "1234" } });
        await wrapper.find("span").trigger("click");

        expect(alertMock).toHaveBeenCalledWith("Failed to copy code!");
    });
});
