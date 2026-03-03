<script setup lang="ts">
import PlayerList from "@/components/PlayerList.vue";
import GameCodeBox from "@/components/GameCodeBox.vue";
import { api } from "@/services/api";
import { gameState, isPlayer } from "@/stores/state";
import GameSettingsComponent from "@/components/GameSettingsComponent.vue";
import type { SettingsRequest } from "@shared/game/api";

const code = gameState.value.code;

function startGame() {
    api.post(`/game/start/${code}`);
}

function updateSettings() {
    const settingsRequest: SettingsRequest = {
        mode: gameState.value.mode,
        settings: {
            roundCount: gameState.value.settings.roundCount,
            roundDurationSeconds: gameState.value.settings.roundDurationSeconds,
        },
    };
    api.post(`/game/settings/${code}`, settingsRequest);
}
</script>

<template>
    <div class="flex flex-col items-center justify-center p-5 gap-y-3 h-screen">
        <GameCodeBox :code="gameState.code" />
        <GameSettingsComponent
            v-model:questions="gameState.settings.roundCount"
            v-model:time="gameState.settings.roundDurationSeconds"
            @update:questions="updateSettings"
            @update:time="updateSettings"
        />
        <PlayerList :players="gameState.players" />
        <Button @click="startGame()" :disabled="isPlayer">Start game</Button>
    </div>
</template>

<style></style>
