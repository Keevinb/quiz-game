<script setup lang="ts">
import NameDialog from '@/components/NameDialog.vue';
import router from '@/router';
import { api } from '@/services/api';
import { joinRoom } from '@/services/socket';
import { gameState, yourPlayerId } from '@/stores/state';
import type { JoinRequest, JoinResponse } from '@shared/game/api';
import { ref } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const showDialog = ref(true);
const code = route.params.code as string;

async function createAsPlayer(playerName: string) {
    const response = await api.post(`/game/join/${code}`, { playerName } as JoinRequest);
    console.log(response.statusText);
    const data = response.data as JoinResponse;

    yourPlayerId.value = data.playerId;
    gameState.value = data.clientState;

    joinRoom(code, yourPlayerId.value);
    router.push(`/lobby/${code}`);
}

</script>

<template>
    <div>
        <NameDialog v-model="showDialog" @submit="createAsPlayer" />
    </div>
</template>

<style scoped>
</style>