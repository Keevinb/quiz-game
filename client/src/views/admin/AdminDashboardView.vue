<script setup lang="ts">
import { Difficulty, type Question } from "@shared/question";
import type { QuestionRequest } from "@shared/admin/api";
import { onMounted, ref } from "vue";
import { useConfirm } from "primevue/useconfirm";
import AdminQuestionDialog from "@/components/AdminQuestionDialog.vue";
import { api } from "@/services/api";

const questions = ref([] as Question[]);

const showAddDialog = ref(false);
const showEditDialog = ref(false);
const selectedQuestion = ref({} as Question);

defineExpose({ questions, showAddDialog, showEditDialog });

const confirm = useConfirm();

onMounted(async () => {
    const response = await api.get("/admin/question");
    questions.value = response.data.questions;
});

function handleAdd() {
    showAddDialog.value = true;
}

function handleEdit(question: Question) {
    selectedQuestion.value = question;
    showEditDialog.value = true;
}

function addQuestion(payload: { text: string; answer: number; difficulty: Difficulty }): void {
    const questionRequest: QuestionRequest = {
        text: payload.text,
        answer: payload.answer,
        difficulty: payload.difficulty,
    };
    api.post("/admin/question", questionRequest).then((response) => {
        if (response.status === 201) {
            questions.value.push(response.data.question);
            showAddDialog.value = false;
        } else {
            console.log("Error: couldn't add question");
        }
    });
}

function saveChanges(question: Question): void {
    const questionRequest: QuestionRequest = {
        text: question.text,
        answer: question.answer,
        difficulty: question.difficulty,
    };
    api.patch(`/admin/question/${question.id}`, questionRequest).then((response) => {
        if (response.status === 200) {
            questions.value = questions.value.map((q) => {
                if (q.id === response.data.question.id) {
                    return response.data.question;
                }
                return q;
            });
            showEditDialog.value = false;
        } else {
            console.log("Error: couldn't save changes");
        }
    });
}

const confirmDelete = (id: number) => {
    confirm.require({
        message: "Are you sure you want to delete this question?",
        header: "Confirm delete",
        icon: "pi pi-exclamation-triangle",
        acceptClass: "p-button-danger",
        accept: async () => {
            const response = await api.delete(`/admin/question/${id}`);
            if (response.status === 204) {
                questions.value = questions.value.filter((question) => question.id !== id);
            } else {
                console.log("Error: couldn't delete question");
            }
        },
        reject: () => {},
        rejectClass: "p-button-text",
    });
};
</script>

<template>
    <div class="flex">
        <div class="w-3/4 flex flex-col justify-center mx-auto">
<<<<<<< Updated upstream
            <div class="flex flex-col items-center justify-center text-2xl font-bold">
=======
            <h1 class="flex flex-col items-center justify-center text-2xl font-bold ">
>>>>>>> Stashed changes
                Admin View
            </h1>
            <h2 class="flex text-center justify-center pb-3.5">
                Add, edit or delete questions
            </h2>
            <div class="flex">
                <span class="w-7/12">Question</span>
                <span class="w-2/12">Answer</span>
                <span class="w-3/12">Difficulty</span>
                <span class="w-15"></span>
                <span class="w-15"></span>
            </div>
            <Listbox :options="questions" scroll-height="400px">
                <template #option="{ option }">
                    <div class="flex flex-row items-center w-full">
                        <span class="w-7/12 break-normal">{{ option.text }}</span>
                        <span class="w-2/12">{{ option.answer }}</span>
                        <span class="w-3/12">{{ option.difficulty }}</span>
                        <i
                            class="w-10 pi pi-pen-to-square hover:scale-150"
                            @click="handleEdit(option)"
                        >
                        </i>
                        <i
                            class="w-10 pi pi-trash hover:scale-150"
                            style="color: red"
                            @click="confirmDelete(option.id)"
                        >
                        </i>
                    </div>
                </template>
            </Listbox>
            <div
                class="w-8 rounded-2xl justify-center flex p-1 bg-green-400 self-center m-10 scale-200 hover:bg-green-300"
                @click="handleAdd"
            >
                <i class="pi pi-plus"></i>
            </div>
        </div>
        <ConfirmDialog />

        <AdminQuestionDialog
            v-model:visible="showAddDialog"
            @addQuestion="addQuestion"
            :edit="false"
        />

        <AdminQuestionDialog
            v-model:visible="showEditDialog"
            @saveChanges="saveChanges"
            :question="selectedQuestion"
            :edit="true"
        />
    </div>
</template>

<style></style>
