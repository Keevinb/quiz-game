import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import AnswerControls from "@/components/AnswerControls.vue";
import { DEFAULT_ANSWER } from "@shared/constants";

describe("AnswerControls.vue", () => {
    it("starts with a default value of 50", () => {
        const wrapper = mount(AnswerControls);
        
        expect(Number(wrapper.find('span').text())).toEqual(DEFAULT_ANSWER);

        const slider = wrapper.find<HTMLInputElement>('input[type="range"]')

        expect(Number(slider.element.value)).toEqual(DEFAULT_ANSWER);

    });

    it("increments and decrements the value", async () => {
        const wrapper = mount(AnswerControls);
        
        const [minusButton, plusButton] = wrapper.findAll('button');

        await plusButton?.trigger('click');
    
        expect(Number(wrapper.find('span').text())).toEqual(51);

        await minusButton?.trigger('click');
        await minusButton?.trigger('click');
        expect(Number(wrapper.find('span').text())).toBe(49);
    });

    it("respects min (0) and max (100) boundaries", async () => {
        const wrapper = mount(AnswerControls);
        
        // Manual override of ref to speed up the test
        wrapper.vm.answer = 99
        const [minusButton, plusButton] = wrapper.findAll('button');

        await plusButton?.trigger('click'); // 100
        await plusButton?.trigger('click'); // Should stay 100
        expect(Number(wrapper.find('span').text())).toEqual(100);

        wrapper.vm.answer = 1;
        await minusButton?.trigger('click'); // 0
        await minusButton?.trigger('click'); // Should stay 0
        expect(Number(wrapper.find('span').text())).toEqual(0);
    });

    it("updates displayed value when slider moves", async () => {
        const wrapper = mount(AnswerControls);
        const slider = wrapper.find('input[type="range"]');

        // setValue triggers the 'input' event which v-model listens to
        await slider.setValue(75);

         expect(Number(wrapper.find('span').text())).toEqual(75);
    });

    it("emits 'submit' with the current answer", async () => {
        const wrapper = mount(AnswerControls);
        
        // Set a value
        await wrapper.find('input[type="range"]').setValue(25);

        // Find the "Lock in answer" button
        const submitBtn = wrapper.findAll('button').find(b => b.text().includes('Lock in'));
        await submitBtn?.trigger('click');

        expect(wrapper.emitted('submit')).toBeTruthy();
        expect(wrapper.emitted('submit')![0]?.pop()).toEqual(25);
    });
});