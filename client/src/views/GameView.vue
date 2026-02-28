<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { GamePhase } from "@shared/game/model";
import { useRoute } from "vue-router";
import SliderComponent from "@/components/SliderComponent.vue";
import { gameState } from "@/stores/state";
import { api } from "@/services/api";

const answer = ref(50);
const route = useRoute();

async function onSubmit() {
    const code = route.params.code;

    await api.post(`game/submit-answer/${code}`, { answer: answer.value });
}
</script>

<template>
    <div class="flex flex-col items-center justify-center h-screen">
        <h1 class="font-bold">You are in Game</h1>
        <span class="text-bg">{{ answer }}</span>
        <h2>{{ gameState.phase === GamePhase.Playing ? gameState.currentQuestion : null }}</h2>
        <SliderComponent v-model="answer" />
        <div class="flex flex-row gap-5">
            <Button @click="router.push('/')">Take me to Home again</Button>
            <Button @click="onSubmit()">Submit answer</Button>
        </div>
    </div>
</template>

<style></style>
