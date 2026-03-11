import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach } from "vitest";
import GameSettings from "@/components/lobby/GameSettings.vue";
import { MAX_DURATION_SEC, MAX_ROUNDS, MIN_DURATION_SEC, MIN_ROUNDS } from "@shared/constants";
import { isHost } from "@/stores/state";

//Mock the Store
vi.mock("@/stores/state", () => ({
    isHost: { value: true, __v_isRef: true },
}));

describe("GameSettings.vue", () => {
    const defaultProps = {
        questions: 6,
        time: 30,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        isHost.value = true;
    });

    it("renders initial values correctly", () => {
        const wrapper = mount(GameSettings, { props: defaultProps });
        const text = wrapper.text();
        expect(text).toContain("6");
        expect(text).toContain("30");
    });

    it("emits update:questions when clicking increment/decrement", async () => {
        const wrapper = mount(GameSettings, { props: defaultProps });
        const qstIncBtn = wrapper.findAll(".pi-caret-right");

        // Click increment questions (first caret-right)
        await qstIncBtn[0]?.trigger("click");

        expect(wrapper.emitted("update:questions")).toBeDefined();

        // Click decrement questions (first caret-left)
        const qstDecBtn = wrapper.findAll(".pi-caret-left");
        await qstDecBtn[0]?.trigger("click");

        expect(wrapper.emitted("update:questions")).toBeDefined();
    });

    it("respects MAX_ROUNDS clamping", async () => {
        // Set questions close to max
        const wrapper = mount(GameSettings, {
            props: { ...defaultProps, questions: MAX_ROUNDS },
        });

        const qstIncBtn = wrapper.findAll(".pi-caret-right")[0]!;

        // Check if UI reflects disabled state
        expect(qstIncBtn.classes()).toContain("pointer-events-none");

        await qstIncBtn.trigger("click");
        // Should not emitt a new update because it's already at max
        expect(wrapper.emitted("update:questions")).toBeUndefined();
        expect(wrapper.props("questions")).toBe(MAX_ROUNDS);
    });

    it("respects MIN_ROUNDS clamping", async () => {
        // Set questions close to max
        const wrapper = mount(GameSettings, {
            props: { ...defaultProps, questions: MIN_ROUNDS },
        });

        const qstDecBtn = wrapper.findAll(".pi-caret-left")[0]!;

        // Check if UI reflects disabled state
        expect(qstDecBtn.classes()).toContain("pointer-events-none");

        await qstDecBtn.trigger("click");
        // Should not emitt a new update because it's already at min
        expect(wrapper.emitted("update:questions")).toBeUndefined();
        expect(wrapper.props("questions")).toBe(MIN_ROUNDS);
    });

    it("respects MAX_DURATION_SEC clamping", async () => {
        const wrapper = mount(GameSettings, {
            props: { ...defaultProps, time: MAX_DURATION_SEC },
        });

        const incBtn = wrapper.findAll(".pi-caret-right")[1]!; // Second caret-right is for time

        expect(incBtn.classes()).toContain("pointer-events-none");

        await incBtn.trigger("click");
        expect(wrapper.emitted("update:time")).toBeUndefined();
        expect(wrapper.props("time")).toBe(MAX_DURATION_SEC);
    });

    it("respects MIN_DURATION_SEC clamping", async () => {
        const wrapper = mount(GameSettings, {
            props: { ...defaultProps, time: MIN_DURATION_SEC },
        });

        const decBtn = wrapper.findAll(".pi-caret-left")[1]!; // Second caret-left is for time

        expect(decBtn.classes()).toContain("pointer-events-none");

        await decBtn.trigger("click");
        expect(wrapper.emitted("update:time")).toBeUndefined();
        expect(wrapper.props("time")).toBe(MIN_DURATION_SEC);
    });

    it("hides controls if the user is not the host", async () => {
        // Import mocked store to flip host status
        isHost.value = false;

        const wrapper = mount(GameSettings, { props: defaultProps });

        // Carets should not be rendered
        expect(wrapper.find(".pi-caret-left").exists()).toBe(false);
        expect(wrapper.find(".pi-caret-right").exists()).toBe(false);

        // Values should still be visible
        expect(wrapper.text()).toContain("6");
    });

    it("emits update:time when clicking increment/decrement", async () => {
        const wrapper = mount(GameSettings, { props: defaultProps });
        const timeIncBtn = wrapper.findAll(".pi-caret-right");

        await timeIncBtn[1]?.trigger("click");

        expect(wrapper.emitted("update:time")).toBeDefined();

        const timeDecBtn = wrapper.findAll(".pi-caret-left");
        await timeDecBtn[1]?.trigger("click");

        expect(wrapper.emitted("update:time")).toBeDefined();
    });
});
