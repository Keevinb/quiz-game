<script setup lang="ts">
import { yourPlayerId } from "@/stores/state";
import type { Player } from "@shared/game/model";

const props = defineProps<{ players: Player[] }>();
</script>
<template>
    <VirtualScroller
        :items="props.players"
        :itemSize="50"
        class="border border-surface-600 bg-surface-700 rounded-2xl"
        style="width: 200px; height: 200px"
    >
        <template v-slot:item="{ item: player, options }">
            <div
                id="player"
                :class="[
                    'flex items-center justify-center p-5 text-xl',
                    { 'bg-surface-600 ': options.odd },
                    { 'font-bold': player.id === yourPlayerId },
                ]"
                style="height: 50px"
            >
                {{ player.name }}
                <p v-if="player.id === yourPlayerId" class="pl-1 font-extralight">(You)</p>
            </div>
        </template>
    </VirtualScroller>
</template>
