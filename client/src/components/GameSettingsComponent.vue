<script setup lang="ts">
import { isPlayer } from "@/stores/state";
import { MAX_DURATION_SEC, MAX_ROUNDS, MIN_DURATION_SEC, MIN_ROUNDS } from "@shared/constants";

const questions = defineModel<number>("questions");
const time = defineModel<number>("time");
</script>

<template>
    <div class="flex flex-wrap justify-center items-center m-12">
        <span class="text-3xl">❓</span>
        <input
            type="number"
            :min="MIN_ROUNDS"
            :max="MAX_ROUNDS"
            v-model.number="questions"
            class="text-center text-3xl mr-5 focus:outline-none"
            :disabled="isPlayer"
        />
        <span class="text-3xl">🕓</span>
        <input
            type="number"
            :min="MIN_DURATION_SEC"
            :max="MAX_DURATION_SEC"
            step="5"
            v-model.number="time"
            class="text-center text-3xl focus:outline-none"
            :disabled="isPlayer"
        />
    </div>
</template>
