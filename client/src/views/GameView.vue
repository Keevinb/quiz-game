<script setup lang="ts">
import FinishedPhase from "@/components/game/FinishedPhase.vue";
import PlayingPhase from "@/components/game/PlayingPhase.vue";
import ResultsPhase from "@/components/game/ResultsPhase.vue";
import { isLeaving, useLeaveGame } from "@/composables/leaveGame";
import { gameState } from "@/stores/state";
import { GamePhase } from "@shared/game/model";
import type { QuizFinished, QuizPlaying, QuizResults } from "@shared/game/quiz";
import { onBeforeRouteLeave } from "vue-router";

const leaveGame = useLeaveGame();

onBeforeRouteLeave((_to, _from, next) => {
    if (isLeaving.value) {
        next();
        return;
    }

    next(false);
    leaveGame();
});
</script>

<template>
    <PlayingPhase v-if="gameState.phase === GamePhase.Playing" :state="gameState as QuizPlaying" />

    <ResultsPhase
        v-else-if="gameState.phase === GamePhase.RoundResult"
        :state="gameState as QuizResults"
    />

    <FinishedPhase
        v-else-if="gameState.phase === GamePhase.Finished"
        :state="gameState as QuizFinished"
    />
</template>

<style scoped></style>
