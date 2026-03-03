<script setup lang="ts">
import PlayerList from "@/components/PlayerList.vue";
import GameCodeBox from "@/components/GameCodeBox.vue";
import { api } from "@/services/api";
import { gameState } from "@/stores/state";
import GameSettingsComponent from "@/components/GameSettingsComponent.vue";

const code = gameState.value.code;

function startGame() {
    console.log(gameState.value.settings.roundCount);
    console.log(gameState.value.settings.roundDurationSeconds);
    api.post(`/game/start/${code}`);
}
</script>

<template>
    <div class="flex flex-col items-center justify-center p-5 gap-y-3 h-screen">
        <GameCodeBox :code="code" />
        <GameSettingsComponent
            v-model:questions="gameState.settings.roundCount"
            v-model:time="gameState.settings.roundDurationSeconds"
        />
        <PlayerList :players="gameState.players" />
        <Button @click="startGame()">Start game</Button>
    </div>
</template>

<style></style>
