import { mount, flushPromises } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminDashboardView from "@/views/admin/AdminDashboardView.vue";
import { api } from "@/services/api";
import { Difficulty } from "@shared/question";

// Mock API and Confirm Service
vi.mock("@/services/api", () => ({
    api: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
    },
}));

const mockConfirm = {
    require: vi.fn(),
};
vi.mock("primevue/useconfirm", () => ({
    useConfirm: () => mockConfirm,
}));

describe("AdminDashboardView.vue", () => {
    const mockQuestions = [
        { id: 1, text: "Question1", answer: 10, difficulty: Difficulty.Easy },
        { id: 2, text: "Question2", answer: 20, difficulty: Difficulty.Hard },
    ];

    beforeEach(() => {
        vi.clearAllMocks();
        // mocked GET response
        vi.mocked(api.get).mockResolvedValue({ data: { questions: mockQuestions } });
        // clear questions ref
    });

    it("fetches and displays questions on mount", async () => {
        const wrapper = mount(AdminDashboardView);

        await flushPromises(); // Wait for API response

        expect(api.get).toHaveBeenCalledWith("/admin/question");
        // Verify internal questions ref was populated
        expect(wrapper.vm.questions).toHaveLength(2);
        expect(wrapper.vm.questions).toEqual(mockQuestions);
        const questionsDiv = wrapper.find("div#listbox");
        const q1 = questionsDiv.text().includes("Question1");
        const q2 = questionsDiv.text().includes("Question2");
        expect(q1).toBeTruthy();
        expect(q2).toBeTruthy();
    });

    it("opens the Add Dialog when the plus button is clicked", async () => {
        const wrapper = mount(AdminDashboardView);

        expect(wrapper.vm.showAddDialog).toBeFalsy();

        const addButton = wrapper.find(".pi-plus");
        await addButton.trigger("click");

        expect(wrapper.vm.showAddDialog).toBeTruthy();
    });

    it("calls API and updates list when adding a question", async () => {
        const newQuestion = {
            id: 3,
            text: "New Question",
            answer: 30,
            difficulty: Difficulty.Easy,
        };
        vi.mocked(api.post).mockResolvedValue({ status: 201, data: { question: newQuestion } });

        const wrapper = mount(AdminDashboardView);

        // Trigger the emit from AdminQuestionDialog
        const dialog = wrapper.findComponent({ name: "AdminQuestionDialog" });
        await dialog.vm.$emit("addQuestion", {
            text: newQuestion.text,
            answer: newQuestion.answer,
            difficulty: newQuestion.difficulty,
        });

        await flushPromises();

        expect(api.post).toHaveBeenCalledWith("/admin/question", {
            text: newQuestion.text,
            answer: newQuestion.answer,
            difficulty: newQuestion.difficulty,
        });
        expect(wrapper.vm.questions).toContainEqual(newQuestion);
    });

    it("triggers delete confirmation and removes item on success", async () => {
        vi.mocked(api.delete).mockResolvedValue({ status: 204 });

        const wrapper = mount(AdminDashboardView);

        await flushPromises(); // Wait for list to load

        const amountOfQuestions = wrapper.vm.questions.length;

        // Click the first trash icon
        const trashIcon = wrapper.find(".pi-trash");
        await trashIcon.trigger("click");

        // Verify PrimeVues confirm service was called
        expect(mockConfirm.require).toHaveBeenCalled();

        // Simulate the user clicking accept
        const acceptCallback = mockConfirm.require.mock.calls[0]?.pop().accept;
        await acceptCallback();

        await flushPromises();

        expect(api.delete).toHaveBeenCalledWith("/admin/question/1");
        expect(wrapper.vm.questions).toHaveLength(amountOfQuestions - 1);
        expect(wrapper.vm.questions).not.toContainEqual(mockQuestions[0]);
    });

    it("Opens the edit dialog upon clicking the edit icon", async () => {
        const wrapper = mount(AdminDashboardView);

        await flushPromises(); // Wait for list to load

        //Click the edit button in the list
        const editIcon = wrapper.find(".pi-pen-to-square");
        await editIcon.trigger("click");

        expect(wrapper.vm.showEditDialog).toBeTruthy();
    });

    it("calls API and updates list when editing a question", async () => {
        const oldQuestion = mockQuestions[0];
        const newQuestion = {
            id: oldQuestion?.id,
            text: "New Question text here",
            answer: oldQuestion?.answer,
            difficulty: oldQuestion?.difficulty,
        };
        vi.mocked(api.patch).mockResolvedValue({ status: 200, data: { question: newQuestion } });

        const wrapper = mount(AdminDashboardView);

        const dialogs = wrapper.findAllComponents({ name: "AdminQuestionDialog" });
        const dialog = dialogs.find((d) => d.props().edit === true);
        await dialog?.vm.$emit("saveChanges", newQuestion);

        await flushPromises();

        //ensure that the API has been called
        expect(api.patch).toHaveBeenCalledWith(`/admin/question/${newQuestion?.id}`, {
            text: newQuestion.text,
            answer: newQuestion.answer,
            difficulty: newQuestion.difficulty,
        });
        // Checking that the old question does not exist and the new one does
        expect(wrapper.vm.questions).not.toContainEqual(oldQuestion);
        expect(wrapper.vm.questions).toContainEqual(newQuestion);
    });
});
