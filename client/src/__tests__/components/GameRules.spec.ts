import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import GameRules from "@/components/GameRules.vue";

describe("GameRules.vue", () => {

    it("renders and displays all the static content", () => {
        const wrapper = mount(GameRules);
        const text = wrapper.text();

        //All text
        expect(text).toContain("How it works");
        expect(text).toContain("Every answer is a number between 0 and 100");
        expect(text).toContain("Your score is your distance from the correct answer");
        expect(text).toContain("Lowest score wins - like golf");
        expect(text).toContain("Correct guess gives -10 points");

        //All icons
        expect(wrapper.find(".pi-hashtag").exists()).toBe(true);
        expect(wrapper.find(".pi-arrows-h").exists()).toBe(true);
        expect(wrapper.find(".pi-trophy").exists()).toBe(true);
        expect(wrapper.find(".pi-bullseye").exists()).toBe(true);
    });

});