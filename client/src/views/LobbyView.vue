<script setup lang="ts">
import PlayerList from "@/components/lobby/PlayerList.vue";
import GameCode from "@/components/lobby/GameCode.vue";
import { api } from "@/services/api";
import { gameState, isHost, isHostPlayer } from "@/stores/state";
import GameSettings from "@/components/lobby/GameSettings.vue";
import type { SettingsRequest } from "@shared/game/api";
import QRCode from "@/components/lobby/QRCode.vue";
import { ref } from "vue";
import { useIsMobile } from "@/composables/isMobile";
import { isLeaving, useLeaveGame } from "@/composables/leaveGame";
import {
    onBeforeRouteLeave,
    type NavigationGuardNext,
    type RouteLocationNormalized,
    type RouteLocationNormalizedLoadedGeneric,
} from "vue-router";
import NameDialog from "@/components/NameDialog.vue";

const code = gameState.value.code;
const QRCodeClicked = ref(false);
const showNameDialog = ref(false);
const isMobile = useIsMobile();

const baseURL = window.location.origin;
const joinURL = baseURL + "/join/" + code;

const leaveGame = useLeaveGame();

const handleNavigationGuard = (
    to: RouteLocationNormalized,
    _from: RouteLocationNormalizedLoadedGeneric,
    next: NavigationGuardNext,
) => {
    if (isLeaving.value) {
        next();
        return;
    }

    if (to.path.startsWith("/game/")) {
        next();
        return;
    }

    next(false);
    leaveGame();
};
onBeforeRouteLeave(handleNavigationGuard);

// EXPOSE it specifically tests
defineExpose({
    handleNavigationGuard,
});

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

async function switchToPresenter() {
    await api.post(`/game/host-presenter/${code}`);
    isHostPlayer.value = false;
}

async function handleNameSubmit(name: string) {
    await api.post(`/game/host-player/${code}`, { name });
    showNameDialog.value = false;
    isHostPlayer.value = true;
}
</script>

<template>
    <div class="flex flex-col items-center justify-start p-5 gap-y-3 h-screen">
        <GameCode :code="gameState.code" class="mt-10 md:mt-0" />

        <QRCode
            :value="joinURL"
            @click="handleClick"
            class="hover:-translate-0.5 hover:scale-105 hover:shadow-lg cursor-pointer size-10 md:size-64 border md:border-4 rounded-sm md:rounded-2xl"
        />

        <div v-if="isHost && !isMobile" class="flex items-center gap-4">
            <i
                class="pi pi-user text-xl!"
                :class="
                    isHostPlayer
                        ? 'text-emerald-400'
                        : 'text-gray-400 hover:text-gray-200 cursor-pointer'
                "
                @click="!isHostPlayer && (showNameDialog = true)"
                :title="isHostPlayer ? 'Player mode' : 'Switch to player mode'"
            ></i>
            <i
                class="pi pi-desktop text-xl!"
                :class="
                    isHostPlayer
                        ? 'text-gray-400 hover:text-gray-200 cursor-pointer'
                        : 'text-sky-400'
                "
                @click="isHostPlayer && switchToPresenter()"
                :title="isHostPlayer ? 'Switch to presenter mode' : 'Presenter mode'"
            ></i>
        </div>

        <GameSettings
            v-model:questions="gameState.settings.roundCount"
            v-model:time="gameState.settings.roundDurationSeconds"
            @update:questions="updateSettings"
            @update:time="updateSettings"
        />

        <PlayerList :players="gameState.players" class="flex-1 min-h-0 overflow-y-auto" />

        <div class="flex flex-col w-full mb-30 md:mb-20 items-center">
            <Button v-if="isHost" @click="startGame" class="w-full max-w-xs">Start Game</Button>
            <Button
                @click="leaveGame()"
                label="Leave"
                severity="danger"
                class="w-full max-w-32 mt-5"
            />
        </div>

        <Dialog
            v-model:visible="QRCodeClicked"
            :modal="true"
            :dismissableMask="true"
            header="Scan to join"
            class="w-[90dvw] max-w-125 lg:max-w-170"
            contentClass="flex items-center justify-center p-0 overflow-hidden "
        >
            <div class="aspect-square w-full m-4 border-2 rounded-2xl bg-white overflow-hidden">
                <QRCode :value="joinURL" />
            </div>
        </Dialog>

        <NameDialog v-model="showNameDialog" @submit="handleNameSubmit" :closable="true" />
    </div>
</template>

<style scoped></style>
