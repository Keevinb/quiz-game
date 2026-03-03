<script setup lang="ts">
import { ref } from "vue";

const numQuestions = ref(10);
const questionTime = ref(30);
</script>

<template>
    <div class="flex flex-wrap m-12">
        <span class="text 2-xl">❓</span>
        <input
            type="number"
            min="1"
            max="50"
            v-model.number="numQuestions"
            class=" text-center text-lg focus:outline-none"
        />
        <span class="text 2-xl">🕓</span>
        <input
            type="number"
            min="5"
            max="90"
            step="5"
            v-model.number="questionTime"
            class=" text-lg focus:outline-none"
        />
    </div>
</template>
