<script setup lang="ts">
import { api } from "@/api";
import PlayerList from "@/components/PlayerList.vue";
import { gameState, playerId } from "@/socket";
import type { StartRequest } from "@shared/game/api";
import { useRoute } from "vue-router";
const route = useRoute();
const code = route.params.code;
function startGame() {
    const req: StartRequest = {
        hostId: playerId.value,
    };
    api.post(`/game/start/${code}`, req);
}
</script>
<template>
    <div class="flex flex-col items-center justify-center p-5 gap-y-3 h-screen">
        <h1 class="text-4xl">You are in Lobby</h1>
        <PlayerList :players="gameState.players" />
        <Button @click="startGame()">Start game</Button>
    </div>
</template>

<style></style>
