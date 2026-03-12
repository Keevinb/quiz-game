import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import NameDialog from "@/components/NameDialog.vue";

describe("NameDialog", () => {
    it("emits submit with player name", async () => {
        const wrapper = mount(NameDialog, {
            props: { modelValue: true, closable: false },
        });

        await wrapper.find("input").setValue("Fred");
        await wrapper
            .findAll("button")
            .find((b) => b.text() === "Continue")
            ?.trigger("click");

        expect(wrapper.emitted("submit")?.[0]).toEqual(["Fred"]);
    });

    it("does not emit submit when name is only whitespace", async () => {
        const wrapper = mount(NameDialog, {
            props: { modelValue: true, closable: false },
        });

        expect(wrapper.text()).not.toContain("Player name is required");
        await wrapper.find("input").setValue("     ");
        await wrapper
            .findAll("button")
            .find((b) => b.text() === "Continue")
            ?.trigger("click");

        expect(wrapper.emitted("submit")).toBeUndefined();
        expect(wrapper.text()).toContain("Player name is required");
    });
    it("pressing enter on keyboard submits form", async () => {
        const wrapper = mount(NameDialog, {
            props: { modelValue: true, closable: false },
        });

        await wrapper.find("#name").setValue("Fred");
        await wrapper.find("#name").trigger("keypress", { key: "Enter" });

        expect(wrapper.emitted("submit")?.[0]).toEqual(["Fred"]);
    });
});
