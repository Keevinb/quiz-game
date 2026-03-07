<script setup lang="ts">
import { yourPlayerId } from "@/stores/state";
import type { Player } from "@shared/game/model";

const props = defineProps<{ players: Player[] }>();
</script>

<template>
    <div class="flex flex-wrap justify-center w-full max-w-md gap-1 content-start">
        <span
            v-for="player in props.players"
            :key="player.id"
            class="px-2 py-1 rounded-full text-lg"
            :class="player.id === yourPlayerId ? 'font-bold text-gray-100' : 'text-gray-200'"
        >
            {{ player.name }}
        </span>
    </div>
</template>

<style scoped></style>
