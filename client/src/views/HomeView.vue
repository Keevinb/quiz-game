<script setup lang="ts">
import router from "@/router";
import type { CreateResponse, JoinRequest, JoinResponse } from "@shared/game/api";
import { ref } from "vue";
import JoinDialog from "@/components/JoinDialog.vue";
import { gameState } from "@/stores/state";
import { joinRoom } from "@/services/socket";
import { api } from "@/services/api";

const showdialog = ref(false);

async function onCreate() {
    api.post("game/create").then((response) => {
        if (response.status === 201) {
            const data = response.data as CreateResponse;
            const code = data.code;
            const hostId = data.hostId;
            gameState.value.code = code;

            joinRoom(code, hostId);

            router.push(`/lobby/${code}`);
        } else {
            console.log("Error: couldn't create game");
        }
    });
}

async function onJoin(playerName: string, code: string) {
    const req: JoinRequest = {
        playerName,
    };
    api.post(`game/join/${code}`, req).then((response) => {
        if (response.status === 200) {
            const data = response.data as JoinResponse;
            const playerId = data.playerId;
            gameState.value = data.clientState;

            joinRoom(code, playerId);

            router.push(`/lobby/${code}`);
        } else {
            console.log("Error: couldn't join game");
            console.log(response);
        }
    });
}

function toggleDialog() {
    showdialog.value = !showdialog.value;
}
</script>

<template>
    <div class="flex flex-col items-center h-screen justify-center gap-y-10">
        <h1 class="text-center text-5xl sm:text-7xl font-bold">Quizly</h1>
        <div class="flex flex-col items-center gap-5 p-5">
            <Button class="w-full" size="large" raised @click="onCreate()">Create Game</Button>
            <Button class="w-full" severity="info" raised size="large" @click="toggleDialog()"
                >Join Game</Button
            >
        </div>
    </div>
    <JoinDialog v-model="showdialog" @join="onJoin" />
</template>

<style></style>
