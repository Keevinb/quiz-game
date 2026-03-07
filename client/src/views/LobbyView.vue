<script setup lang="ts">
import PlayerList from "@/components/lobby/PlayerList.vue";
import GameCode from "@/components/lobby/GameCode.vue";
import { api } from "@/services/api";
import { gameState, isHost } from "@/stores/state";
import GameSettings from "@/components/lobby/GameSettings.vue";
import type { SettingsRequest } from "@shared/game/api";
import QRCode from "@/components/lobby/QRCode.vue";
import { ref } from "vue";

const code = gameState.value.code;
const QRCodeClicked = ref(false);

const baseURL = window.location.origin;
const joinURL = baseURL + "/join/" + code;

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

function handleClick() {
    QRCodeClicked.value = true;
}
</script>

<template>
    <div class="flex flex-col items-center justify-start p-5 gap-y-3 h-screen">
        <GameCode :code="gameState.code" />

        <QRCode
            :value="joinURL"
            @click="handleClick"
            class="hover:-translate-0.5 hover:scale-105 hover:shadow-lg cursor-pointer size-10 md:size-64 border md:border-4 rounded-sm md:rounded-2xl"
        />

        <GameSettings
            v-model:questions="gameState.settings.roundCount"
            v-model:time="gameState.settings.roundDurationSeconds"
            @update:questions="updateSettings"
            @update:time="updateSettings"
        />

        <PlayerList :players="gameState.players" class="flex-1 min-h-0 overflow-y-auto" />

        <Button v-if="isHost" @click="startGame" class="mb-10 md:mb-20">Start game</Button>

        <Dialog
            v-model:visible="QRCodeClicked"
            :modal="true"
            :dismissableMask="true"
            header="Scan code"
            class="w-[90dvw] max-w-125 lg:max-w-170"
            contentClass="flex items-center justify-center p-0 overflow-hidden "
        >
            <div class="aspect-square w-full m-4 border-2 rounded-2xl bg-white">
                <QRCode :value="joinURL" />
            </div>
        </Dialog>
    </div>
</template>

<style scoped></style>
