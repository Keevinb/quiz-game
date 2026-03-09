<script setup lang="ts">
import { DEFAULT_ANSWER } from "@shared/constants";
import { ref } from "vue";

const emit = defineEmits<{ submit: [answer: number] }>();

const answer = ref(DEFAULT_ANSWER);

function incAnswer() {
    answer.value = Math.min(100, answer.value + 1);
}

function decAnswer() {
    answer.value = Math.max(0, answer.value - 1);
}

defineExpose({
    answer,
});
</script>

<template>
    <div class="flex flex-col items-center gap-4 w-full" style="touch-action: manipulation;">
        <div class="relative w-full">
            <input
                id="labels-range-input"
                type="range"
                v-model.number="answer"
                min="0"
                max="100"
                class="w-full h-2 bg-emerald-400 rounded-full appearance-none cursor-pointer"
            />
        </div>
        <div class="flex items-center gap-4">
            <Button icon="pi pi-minus" severity="secondary" rounded @click="decAnswer" />
            <span class="text-4xl font-bold min-w-16 text-center"> {{ answer }}</span>
            <Button icon="pi pi-plus" severity="secondary" rounded @click="incAnswer" />
        </div>

        <Button
            label="Lock in answer"
            severity="success"
            class="w-full max-w-xs"
            @click="emit('submit', answer)"
        />
    </div>
</template>
