<script setup lang="ts">
import { api } from "@/services/api";
import { answeredPlayers, isHostPlayer, isPlayer, yourPlayerId } from "@/stores/state";
import type { SubmitRequest } from "@shared/game/api";
import { PlayerStatus } from "@shared/game/model";
import type { QuizPlaying } from "@shared/game/quiz";
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRoute } from "vue-router";
import AnswerControls from "./AnswerControls.vue";

const props = defineProps<{ state: QuizPlaying }>();

const hasAnswered = computed(() => {
    return answeredPlayers.value.has(yourPlayerId.value);
});

const route = useRoute();

const now = ref(Date.now());
let timer: ReturnType<typeof setInterval>;

onMounted(() => {
    timer = setInterval(() => {
        now.value = Date.now();
    }, 100);
});

onUnmounted(() => {
    clearInterval(timer);
});

const secondsLeft = computed(() => {
    const diff = Math.max(0, Math.ceil((props.state.endsAt - now.value) / 1000));
    return diff;
});

const roundDisplay = computed(() => {
    return `${props.state.currentRoundIndex + 1}/${props.state.settings.roundCount}`;
});

const playerScore = computed(() => {
    const player = props.state.players.find((p) => p.id === yourPlayerId.value);
    return player?.score ?? 0;
});

const playersNotAnswered = computed(() => {
    return props.state.players.filter(
        (p) => p.status === PlayerStatus.Playing && !answeredPlayers.value.has(p.id),
    );
});

const answerProgress = computed(() => {
    const total = props.state.players.filter((p) => p.status === PlayerStatus.Playing).length;
    const answered = answeredPlayers.value.size;
    return total > 0 ? Math.round((answered / total) * 100) : 0;
});

async function onSubmit(answer: number) {
    const code = route.params.code;
    await api.post(`/game/submit-answer/${code}`, { answer } as SubmitRequest);
}
</script>

<template>
    <div class="flex flex-col h-full p-4 gap-6">
        <!-- top "bar" -->
        <div class="flex w-full items-start justify-between">
            <span
                class="text-sm font-semibold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded"
            >
                {{ roundDisplay }}
            </span>
            <span
                id="timer"
                class="text-4xl font-semibold px-2 py-1 rounded transition-colors duration-500"
                :class="
                    secondsLeft <= 15
                        ? 'text-red-400 bg-red-400/10 animate-pulse-timer'
                        : 'text-white'
                "
            >
                {{ secondsLeft }}
            </span>
            <span v-if="isPlayer || isHostPlayer" class="text-sm font-semibold text-amber-400">
                {{ playerScore }} pts
            </span>
            <span v-else class="text-sm font-semibold invisible">0 pts</span>
        </div>

        <!-- answering view -->
        <template v-if="!hasAnswered && (isPlayer || isHostPlayer)">
            <div class="flex flex-1 items-center justify-center">
                <h2 class="text-xl font-bold text-center">
                    {{ state.currentQuestion }}
                </h2>
            </div>

            <div class="flex-1 flex items-start w-full max-w-2xl mx-auto">
                <AnswerControls @submit="onSubmit" />
            </div>
        </template>

        <!-- after answering, show which players are slow -->
        <template v-else>
            <div class="flex-1 flex flex-col items-center justify-center">
                <h2 class="text-xl font-bold text-center">
                    {{ state.currentQuestion }}
                </h2>
                <ProgressBar
                    :value="answerProgress"
                    :show-value="false"
                    class="w-full max-w-lg h-3 rounded-full mt-10"
                />
            </div>

            <div class="flex-2 flex flex-col w-full items-center">
                <h2 class="text-lg font-bold text-center text-gray-200">Waiting for</h2>

                <div class="flex flex-wrap gap-2 justify-center mt-3 max-w-4xl">
                    <div
                        v-for="player in playersNotAnswered"
                        :key="player.id"
                        class="flex flex-col items-center gap-1"
                    >
                        <span
                            class="px-2 py-1 text-sm min-w-25 text-center bg-white/5 text-gray-200 rounded-full overflow-hidden"
                        >
                            {{ player.name }}

                            <ProgressBar
                                mode="indeterminate"
                                class="w-full rounded-full"
                                style="height: 1px"
                            />
                        </span>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>

<style scoped>
.animate-pulse-timer {
    animation: pulse-timer 1s ease-in-out infinite;
}

@keyframes pulse-timer {
    0%,
    100% {
        opacity: 1;
        transform: scale(1);
    }
    50% {
        opacity: 0.7;
        transform: scale(1.1);
    }
}
</style>
