<script setup lang="ts">
import type { Player } from "@shared/game/model";

const props = defineProps<{ players: Player[] }>();
</script>
<template>
    <VirtualScroller
        :items="props.players"
        :itemSize="50"
        class="border border-surface-200 dark:border-surface-700 rounded"
        style="width: 200px; height: 200px"
    >
        <template v-slot:item="{ item: player, options }">
            <div
                :class="[
                    'flex items-center p-2',
                    { 'bg-surface-100 dark:bg-surface-700': options.odd },
                ]"
                style="height: 50px"
            >
                {{ player.name }}
            </div>
        </template>
    </VirtualScroller>
</template>
