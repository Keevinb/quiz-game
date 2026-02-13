<script setup lang="ts">
import router from "@/router";
import { gameState } from "@/socket";
import { GamePhase } from "@shared/game/model";
</script>

<template>
    <div class="flex flex-col items-center justify-center h-screen">
        <h1 class="font-bold">You are in Game</h1>
        <h2>{{ gameState.phase === GamePhase.Playing ? gameState.currentQuestion : null }}</h2>
        <Button @click="router.push('/')">Take me to Home again</Button>
    </div>
</template>

<style></style>
