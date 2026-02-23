<script setup lang="ts">
import { Difficulty, type Question } from "@shared/question";
import { ref, watch } from "vue";

const props = defineProps<{ question?: Question; edit: boolean }>();

const visible = defineModel<boolean>("visible");

watch(visible, (val) => {
    if (val) {
        if (props.edit && props.question) {
            form.value.text = props.question.text;
            form.value.answer = props.question.answer;
            form.value.difficulty = props.question.difficulty;
        } else {
            form.value.text = "";
            form.value.answer = 0;
            form.value.difficulty = Difficulty.Easy;
        }
    }
});

const form = ref({
    text: props.edit ? props.question!.text : "",
    answer: props.edit ? props.question!.answer : 0,
    difficulty: props.edit ? props.question!.difficulty : Difficulty.Easy,
});

/* watch(
    () => props.question,
    (q) => {
        if (q) {
            form.value.text = q.text;
            form.value.answer = q.answer;
            form.value.difficulty = q.difficulty;
        }
    },
); */

const emit = defineEmits<{
    (
        e: "saveChanges",
        payload: { id: number; text: string; answer: number; difficulty: Difficulty },
    ): void;
    (e: "addQuestion", payload: { text: string; answer: number; difficulty: Difficulty }): void;
}>();

function submit() {
    if (props.edit) {
        saveChanges();
    } else {
        addNewQuestion();
    }
}

function saveChanges() {
    emit("saveChanges", {
        id: props.question!.id,
        text: form.value.text,
        answer: form.value.answer,
        difficulty: form.value.difficulty,
    });
    visible.value = false;
}

function addNewQuestion() {
    emit("addQuestion", {
        text: form.value.text,
        answer: form.value.answer,
        difficulty: form.value.difficulty,
    });
    visible.value = false;
}

</script>

<template>
    <Dialog v-model:visible="visible">
        <template #header>
            <div class="inline-flex items-center justify-center gap-2">
                <span class="font-bold whitespace-nowrap">{{
                    props.edit ? "Edit question" : "Add question"
                }}</span>
            </div>
        </template>
        <div class="flex items-center gap-4 mb-2">
            <label for="text" class="font-semibold w-24">Question</label>
            <Textarea
                v-model="form.text"
                required
                rows="4"
                id="text"
                class="flex-auto"
                autocomplete="off"
            />
        </div>
        <div class="flex items-center gap-4 mb-2">
            <label for="answer" class="font-semibold w-24">Answer</label>
            <InputNumber
                v-model="form.answer"
                required
                :min="0"
                :max="100"
                id="answer"
                class="flex-auto"
                autocomplete="off"
            />
        </div>
        <div class="flex items-center gap-4 mb-2">
            <label for="difficulty" class="font-semibold w-24">Difficulty</label>
            <Select
                v-model="form.difficulty"
                required
                :options="Object.values(Difficulty)"
            ></Select>
        </div>
        <template #footer>
            <Button label="Cancel" text severity="secondary" @click="visible = false" />
            <Button
                label="Save"
                variant="outlined"
                severity="secondary"
                @click="submit"
                autofocus
            />
        </template>
    </Dialog>
</template>

<style></style>
