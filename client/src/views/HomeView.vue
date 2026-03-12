<script setup lang="ts">
import router from "@/router";
import type {
    CreateResponse,
    HostPlayerRequest,
    JoinRequest,
    JoinResponse,
} from "@shared/game/api";
import { ref } from "vue";
import JoinDialog from "@/components/JoinDialog.vue";
import NameDialog from "@/components/NameDialog.vue";
import { gameState, isHost, isHostPlayer, yourPlayerId } from "@/stores/state";
import { joinRoom } from "@/services/socket";
import { api } from "@/services/api";
import { useIsMobile } from "@/composables/isMobile";
import GameRules from "@/components/GameRules.vue";

const isMobile = useIsMobile();
const showJoindialog = ref(false);
const showNameDialog = ref(false);

async function onCreate() {
    if (isMobile.value) {
        showNameDialog.value = true;
    } else {
        await createAsPresenter();
    }
}

async function createAsPresenter() {
    const response = await api.post("game/create");
    const data = response.data as CreateResponse;

    gameState.value.code = data.code;
    isHost.value = true;
    yourPlayerId.value = data.hostId;

    await joinRoom(data.code, data.hostId);
    router.push(`/lobby/${data.code}`);
}

async function createAsPlayer(playerName: string) {
    const response = await api.post("game/create");
    const data = response.data as CreateResponse;

    gameState.value.code = data.code;
    isHost.value = true;
    yourPlayerId.value = data.hostId;
    isHostPlayer.value = true;

    await joinRoom(data.code, data.hostId);
    await api.post(`/game/host-player/${data.code}`, { name: playerName } as HostPlayerRequest);

    router.push(`/lobby/${data.code}`);
}

async function onJoin(playerName: string, code: string) {
    const response = await api.post(`game/join/${code}`, { playerName } as JoinRequest);
    const data = response.data as JoinResponse;

    yourPlayerId.value = data.playerId;
    gameState.value = data.clientState;

    joinRoom(code, yourPlayerId.value);

    router.push(`/lobby/${code}`);
}
</script>

<template>
    <div>
        <div class="flex flex-col items-center h-screen justify-center gap-y-10">
            <h1
                class="text-center text-5xl sm:text-7xl font-bold bg-linear-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent pb-1"
            >
                Quizly
            </h1>

            <GameRules />

            <div class="flex flex-col items-center gap-5 p-5">
                <Button class="w-full" size="large" raised @click="onCreate()">Create Game</Button>

                <Button
                    class="w-full"
                    severity="info"
                    raised
                    size="large"
                    @click="showJoindialog = true"
                    >Join Game</Button
                >
            </div>
        </div>

        <JoinDialog v-model="showJoindialog" @join="onJoin" />

        <NameDialog v-model="showNameDialog" @submit="createAsPlayer" :closable="false" />
    </div>
</template>

<style></style>
