<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { gameState } from "@/socket";
import { GamePhase } from "@shared/game/model";
import Slider from "@/components/Slider.vue";
import { useRoute } from "vue-router";
import { api } from "@/api";

const score = ref(50);
const route = useRoute();

async function onSubmit() {
    const code = route.params.code;

    await api.post(`game/submit-answer/${code}`, { answer: score.value });
}
</script>

<template>
    <div class="flex flex-col items-center justify-center h-screen">
        <h1 class="font-bold">You are in Game</h1>
        <span class="text-bg">{{ score }}</span>
        <h2>{{ gameState.phase === GamePhase.Playing ? gameState.currentQuestion : null }}</h2>
        <Slider v-model="score" />
        <div class="flex flex-row gap-5">
            <Button @click="router.push('/')">Take me to Home again</Button>
            <Button @click="onSubmit()">Submit answer</Button>
        </div>
    </div>
</template>

<style></style>
