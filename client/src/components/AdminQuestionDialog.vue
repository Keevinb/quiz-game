<script setup lang="ts">
import { Difficulty, type Question } from "@shared/question";
import { ref, watch } from "vue";

const props = defineProps<{ question?: Question; edit: boolean }>();

const visible = defineModel<boolean>("visible");

const questionsInvalid = ref(false);
const answersInvalid = ref(false);
const difficultyInvalid = ref(false);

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

const emit = defineEmits<{
    (
        e: "saveChanges",
        payload: { id: number; text: string; answer: number; difficulty: Difficulty },
    ): void;
    (e: "addQuestion", payload: { text: string; answer: number; difficulty: Difficulty }): void;
}>();

function submit() {
    if (
        form.value.text.length <= 4 ||
        form.value.answer == undefined ||
        form.value.answer < 0 ||
        form.value.answer > 100 ||
        !form.value.difficulty
    ) {
        questionsInvalid.value = form.value.text.length <= 4;
        answersInvalid.value =
            form.value.answer == undefined || form.value.answer < 0 || form.value.answer > 100;
        difficultyInvalid.value = !form.value.difficulty;
        return;
    }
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
    <Dialog v-model:visible="visible" class="w-[50%]">
        <template #header>
            <div class="inline-flex items-center justify-center gap-2">
                <span class="font-bold whitespace-nowrap">{{
                    props.edit ? "Edit question" : "Add question"
                }}</span>
            </div>
        </template>
        <div class="flex flex-col gap-y-4">
            <IftaLabel>
                <Textarea
                    v-model="form.text"
                    required
                    rows="4"
                    id="question"
                    class="w-full"
                    autocomplete="off"
                    :invalid="questionsInvalid"
                />
                <label for="question" class="font-semibold w-24">Question</label>
                <Message v-if="questionsInvalid" severity="error" variant="simple" size="small"
                    >Question length must be longer than 4 characters</Message
                >
            </IftaLabel>
            <IftaLabel>
                <InputNumber
                    v-model="form.answer"
                    required
                    :min="0"
                    :max="100"
                    id="answer"
                    autocomplete="off"
                    :invalid="answersInvalid"
                    class="w-full"
                />
                <label for="answer">Answer</label>
                <Message v-if="answersInvalid" severity="error" variant="simple" size="small"
                    >Answer is required</Message
                >
            </IftaLabel>
            <IftaLabel>
                <Select
                    id="difficulty"
                    v-model="form.difficulty"
                    :options="Object.values(Difficulty)"
                    :invalid="difficultyInvalid"
                    class="w-full"
                />
                <label for="difficulty">Difficulty</label>
                <Message v-if="difficultyInvalid" severity="error" variant="simple" size="small"
                    >Difficulty is required</Message
                >
            </IftaLabel>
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
