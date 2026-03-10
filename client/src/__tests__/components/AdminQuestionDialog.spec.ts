import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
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
            },
        });

        // Open dialog
        await wrapper.setProps({ visible: true });

        const questionElement = wrapper.find("textarea");
        const answerElement = wrapper.find<HTMLInputElement>('input[type="number"]');
        const difficultyElement = wrapper.find("select");

        expect(questionElement.element.value).toBe(mockQuestion.text);
        expect(Number(answerElement.element.value)).toEqual(mockQuestion.answer);
        expect(difficultyElement.element.value).toBe(mockQuestion.difficulty);
    });

    it("resets the form when opening in add mode", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                question: mockQuestion, //In case the question contains content
                edit: false,
                visible: false,
            },
        });

        await wrapper.setProps({ visible: true });

        const questionElement = wrapper.find("textarea");
        const answerElement = wrapper.find<HTMLInputElement>('input[type="number"]');
        const difficultyElement = wrapper.find("select");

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
            },
        });

        // Dialog visible
        expect(wrapper.isVisible()).toBeTruthy();
        // Simulate user changing text
        const questionElement = wrapper.find("textarea");
        questionElement.setValue("Updated Question");
        await wrapper.vm.$nextTick();

        // Find the Save button and click (assuming it's the second button in footer)
        const buttons = wrapper.findAll("button");
        const saveButton = buttons.find((b) => b.text() === "Save");
        await saveButton?.trigger("click");

        expect(wrapper.emitted()).toHaveProperty("saveChanges");
        expect(wrapper.emitted("saveChanges")![0]?.pop()).toEqual({
            id: mockQuestion.id,
            text: "Updated Question",
            answer: mockQuestion.answer,
            difficulty: mockQuestion.difficulty,
        });
        wrapper.vm.$nextTick();

        // Ensure dialog closes
        expect(wrapper.isVisible()).toBeFalsy();
    });

    it("emits 'addQuestion' with correct data in add mode", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                edit: false,
                visible: true,
            },
        });

        expect(wrapper.isVisible()).toBeTruthy();

        const questionElement = wrapper.find("textarea");
        const answerElement = wrapper.find<HTMLInputElement>('input[type="number"]');
        const difficultyElement = wrapper.find("select");
        questionElement.setValue("New Question");
        answerElement.setValue(50);
        difficultyElement.setValue(Difficulty.Hard);
        await wrapper.vm.$nextTick();

        const buttons = wrapper.findAll("button");
        const saveButton = buttons.find((b) => b.text() === "Save");
        await saveButton?.trigger("click");

        expect(wrapper.emitted()).toHaveProperty("addQuestion");
        expect(wrapper.emitted("addQuestion")![0]?.pop()).toEqual({
            text: "New Question",
            answer: 50,
            difficulty: Difficulty.Hard,
        });
        wrapper.vm.$nextTick();

        // Ensure dialog closes
        expect(wrapper.isVisible()).toBeFalsy();
    });

    it("Dialog closes on Cancel button click", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                edit: false,
                visible: true,
            },
        });
        expect(wrapper.isVisible()).toBeTruthy();
        const buttons = wrapper.findAll("button");
        const cancelButton = buttons.find((b) => b.text() === "Cancel");
        await cancelButton?.trigger("click");
        expect(wrapper.isVisible()).toBeFalsy();
    });

    //Error paths
    it("Tries to save a question without a question text", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                edit: false,
                visible: true,
            },
        });

        const buttons = wrapper.findAll("button");
        const saveButton = buttons.find((b) => b.text() === "Save");
        await saveButton?.trigger("click");

        // Correct error message becomes visible
        const errorMessage = wrapper.find("p#message");
        expect(errorMessage.exists()).toBe(true);
        expect(errorMessage.text()).toContain("Question length must be longer than 4 characters");
        expect(errorMessage.text()).not.toContain("Answer is required");
        expect(errorMessage.text()).not.toContain("Difficulty is required");
        //No emits because theres no question text.
        expect(wrapper.emitted("saveChanges")).toBeUndefined();
        expect(wrapper.emitted("addQuestion")).toBeUndefined();
    });

    it("Tries to save a question with negative input-number", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                edit: false,
                visible: true,
            },
        });
        const questionElement = wrapper.find("textarea");
        questionElement.setValue("New question");
        const answerElement = wrapper.find<HTMLInputElement>('input[type="number"]');
        answerElement.setValue(-1);
        await wrapper.vm.$nextTick();
        const buttons = wrapper.findAll("button");
        const saveButton = buttons.find((b) => b.text() === "Save");
        await saveButton?.trigger("click");

        // Error message becomes visible
        const errorMessage = wrapper.find("p#message");
        expect(errorMessage.exists()).toBe(true);
        expect(errorMessage.text()).toContain("Answer is required");
        expect(errorMessage.text()).not.toContain("Difficulty is required");
        expect(errorMessage.text()).not.toContain(
            "Question length must be longer than 4 characters",
        );
        //No emits because answer is below 0.
        expect(wrapper.emitted("saveChanges")).toBeUndefined();
        expect(wrapper.emitted("addQuestion")).toBeUndefined();
    });
    it("Tries to save a questions without difficulty", async () => {
        const wrapper = mount(AdminQuestionDialog, {
            props: {
                edit: false,
                visible: true,
            },
        });
        const questionElement = wrapper.find("textarea");
        questionElement.setValue("New question");
        const answerElement = wrapper.find<HTMLInputElement>('input[type="number"]');
        answerElement.setValue(1);
        const difficultyElement = wrapper.find("select");
        difficultyElement.setValue("");

        await wrapper.vm.$nextTick();
        const buttons = wrapper.findAll("button");
        const saveButton = buttons.find((b) => b.text() === "Save");
        await saveButton?.trigger("click");

        // Error message becomes visible
        const errorMessage = wrapper.find("p#message");
        expect(errorMessage.exists()).toBe(true);
        expect(errorMessage.text()).toContain("Difficulty is required");
        expect(errorMessage.text()).not.toContain(
            "Question length must be longer than 4 characters",
        );
        expect(errorMessage.text()).not.toContain("Answer is required");
        //No emits because answer is below 0.
        expect(wrapper.emitted("saveChanges")).toBeUndefined();
        expect(wrapper.emitted("addQuestion")).toBeUndefined();
    });
});
