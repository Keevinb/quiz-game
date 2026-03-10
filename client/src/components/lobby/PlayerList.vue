<script setup lang="ts">
import { yourPlayerId } from "@/stores/state";
import { PlayerStatus, type Player } from "@shared/game/model";

const props = defineProps<{ players: Player[] }>();
</script>

<template>
    <div class="flex justify-center w-full max-w-2xl md:items-start">
        <div class="flex flex-wrap justify-center gap-2 content-start pt-10">
            <span
                v-for="player in props.players"
                :key="player.id"
                class="px-2 py-1 rounded-full text-sm bg-white/5 min-w-25 text-center flex items-center justify-center"
                :class="
                    player.status !== PlayerStatus.Lobby
                        ? 'text-gray-400'
                        : player.id === yourPlayerId
                          ? 'font-bold text-gray-100'
                          : 'text-gray-200'
                "
            >
                {{ player.name }}
                <ProgressSpinner
                    v-if="player.status !== PlayerStatus.Lobby"
                    style="width: 14px; height: 14px"
                    stroke-width="4"
                />
            </span>
        </div>
    </div>
</template>

<style scoped></style>
