import { mount } from "@vue/test-utils";
import { describe, it, expect,} from "vitest";
import AdminQuestionDialog from "@/components/AdminQuestionDialog.vue";
import { Difficulty } from "@shared/question";

describe("AdminQuestionDialog.vue", () => {
    const mockQuestion = {
        id: 1,
        text: "What is 2+2?",
        answer: 4,
        difficulty: Difficulty.Easy,
    };

    it("populates the form when opening in edit mode", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                question: mockQuestion,
                edit: true,
                visible: false,
            }
        });
        
        // Open dialog
        await wrapper.setProps({ visible: true });

        const questionElement = wrapper.find('textarea')
        const answerElement = wrapper.find<HTMLInputElement>('input[type="number"]')
        const difficultyElement = wrapper.find('select')
        

        expect(questionElement.element.value).toBe(mockQuestion.text);
        expect(Number(answerElement.element.value)).toEqual(mockQuestion.answer);
        expect(difficultyElement.element.value).toBe(mockQuestion.difficulty);
    });

    it("resets the form when opening in add mode", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                question: mockQuestion, //In case the question contains content
                edit: false,
                visible: false
            }
        });

        await wrapper.setProps({ visible: true });

        const questionElement = wrapper.find('textarea')
        const answerElement = wrapper.find<HTMLInputElement>('input[type="number"]')
        const difficultyElement = wrapper.find('select')
        

        expect(questionElement.element.value).toBe("");
        expect(Number(answerElement.element.value)).toEqual(0);
        expect(difficultyElement.element.value).toBe(Difficulty.Easy);
    });

    it("emits 'saveChanges' with correct data in edit mode", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                question: mockQuestion,
                edit: true,
                visible: true,
            }
        });

        // Dialog visible
        expect(wrapper.isVisible()).toBeTruthy();
        // Simulate user changing text
        const questionElement = wrapper.find('textarea')
        questionElement.setValue("Updated Question")
        await wrapper.vm.$nextTick();
        
        // Find the Save button and click (assuming it's the second button in footer)
        const buttons = wrapper.findAll("button");
        const saveButton = buttons.find(b => b.text() === "Save");
        await saveButton?.trigger("click");

        expect(wrapper.emitted()).toHaveProperty("saveChanges");
        expect(wrapper.emitted('saveChanges')![0]?.pop()).toEqual({
            id: mockQuestion.id,
            text: "Updated Question",
            answer: mockQuestion.answer,
            difficulty: mockQuestion.difficulty,
        });
        wrapper.vm.$nextTick();
        
        // Ensure dialog closes
        expect(wrapper.isVisible()).toBeFalsy();
    });
});