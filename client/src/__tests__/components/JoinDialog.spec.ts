import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import JoinDialog from "@/components/JoinDialog.vue";

describe("JoinDialog", () => {
    it("emits join with playername and code", async () => {
        const wrapper = mount(JoinDialog, {
            props: { modelValue: true },
        });

        await wrapper.find("#playername").setValue("Fred");
        await wrapper.find("#code").setValue("2345");
        await wrapper
            .findAll("button")
            .find((b) => b.text() === "Join")
            ?.trigger("click");

        expect(wrapper.emitted("join")?.[0]).toEqual(["Fred", "2345"]);
    });
    it("pressing enter on keyboard submits form", async () => {
        const wrapper = mount(JoinDialog, {
            props: { modelValue: true },
        });

        await wrapper.find("#playername").setValue("Fred");
        await wrapper.find("#code").setValue("2345");
        await wrapper.find("#code").trigger("keypress", { key: "Enter" });

        expect(wrapper.emitted("join")?.[0]).toEqual(["Fred", "2345"]);
    })
});
