<script setup lang="ts">
import { isHost } from "@/stores/state";
import { MAX_DURATION_SEC, MAX_ROUNDS, MIN_DURATION_SEC, MIN_ROUNDS } from "@shared/constants";

const QUESTION_INCREMENT = 3;
const TIME_INCREMENT = 15;

const questions = defineModel<number>("questions", { required: true });
const time = defineModel<number>("time", { required: true });

function incQuestions() {
    const clampedValue = Math.min(questions.value + QUESTION_INCREMENT, MAX_ROUNDS);
    if (clampedValue === questions.value) return;
    questions.value = clampedValue;
}

function decQuestions() {
    const clampedValue = Math.max(questions.value - QUESTION_INCREMENT, MIN_ROUNDS);
    if (clampedValue === questions.value) return;
    questions.value = clampedValue;
}

function incTime() {
    const clampedValue = Math.min(time.value + TIME_INCREMENT, MAX_DURATION_SEC);
    if (clampedValue === time.value) return;
    time.value = clampedValue;
}

function decTime() {
    const clampedValue = Math.max(time.value - TIME_INCREMENT, MIN_DURATION_SEC);
    if (clampedValue === time.value) return;
    time.value = clampedValue;
}
</script>

<template>
    <div class="flex justify-center items-center gap-10 max-w-md touch-manipulation select-none">
        <div class="flex flex-col items-center">
            <i class="pi pi-question-circle text-xl! text-violet-400" title="Number question rounds"></i>
            <div class="flex items-center gap-2">
                <i
                    v-if="isHost"
                    class="pi pi-caret-left cursor-pointer text-2xl! hover:scale-125 text-violet-100 p-1"
                    @click="decQuestions"
                    :class="
                        questions === MIN_ROUNDS ? 'opacity-50 pointer-events-none' : 'opacity-100'
                    "
                ></i>
                <span class="text-2xl font-semibold text-gray-100 w-10 text-center">{{
                    questions
                }}</span>
                <i
                    v-if="isHost"
                    class="pi pi-caret-right cursor-pointer text-2xl! hover:scale-125 text-violet-100 p-1"
                    @click="incQuestions"
                    :class="
                        questions === MAX_ROUNDS ? 'opacity-50 pointer-events-none' : 'opacity-100'
                    "
                ></i>
            </div>
        </div>

        <div class="flex flex-col items-center">
            <i class="pi pi-stopwatch text-xl! text-amber-400" title="Time per question (seconds)"></i>
            <div class="flex items-center gap-2">
                <i
                    v-if="isHost"
                    class="pi pi-caret-left cursor-pointer text-2xl! hover:scale-125 text-amber-100 p-1"
                    @click="decTime"
                    :class="
                        time === MIN_DURATION_SEC ? 'opacity-50 pointer-events-none' : 'opacity-100'
                    "
                ></i>

                <span class="text-2xl font-semibold text-gray-100 w-10 text-center">{{
                    time
                }}</span>

                <i
                    v-if="isHost"
                    class="pi pi-caret-right cursor-pointer text-2xl! hover:scale-125 text-amber-100 p-1"
                    @click="incTime"
                    :class="
                        time === MAX_DURATION_SEC ? 'opacity-50 pointer-events-none' : 'opacity-100'
                    "
                ></i>
            </div>
        </div>
    </div>
</template>
