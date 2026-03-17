<script setup lang="ts">
import { api } from "@/services/api";
import { isHost, isHostPlayer, isPlayer, yourPlayerId } from "@/stores/state";
import { PlayerStatus } from "@shared/game/model";
import type { QuizResults } from "@shared/game/quiz";
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";

const props = defineProps<{ state: QuizResults }>();

const roundDisplay = computed(() => {
    return `${props.state.currentRoundIndex + 1}/${props.state.settings.roundCount}`;
});

const playerScore = computed(() => {
    const player = props.state.players.find((p) => p.id === yourPlayerId.value);
    return player?.score ?? 0;
});

const playerAnswers = computed(() => {
    return props.state.players
        .filter((p) => p.status === PlayerStatus.Playing)
        .map((p) => ({
            name: p.name,
            answer: props.state.roundAnswers[p.id]!,
        }))
        .sort((a, b) => {
            return (
                Math.abs(a.answer - props.state.correctAnswer) -
                Math.abs(b.answer - props.state.correctAnswer)
            );
        });
});

function answerClass(answer: number) {
    const diff = Math.abs(answer - props.state.correctAnswer);
    if (diff <= 10) return "text-emerald-400 bg-emerald-400/10";
    if (diff <= 20) return "text-yellow-400 bg-yellow-400/10";
    if (diff <= 40) return "text-orange-400 bg-orange-400/10";
    return "text-red-400 bg-red-400/10";
}

const route = useRoute();

async function nextRound() {
    const code = route.params.code;
    await api.post(`/game/next-round/${code}`);
}

// to animate in player answers 1-by-1
const visibleCount = ref(0);

onMounted(() => {
    const total = playerAnswers.value.length;
    let delay = 300;

    for (let i = 0; i < total; i++) {
        const currentDelay = delay;

        setTimeout(() => {
            visibleCount.value = i + 1;
        }, currentDelay);

        delay += Math.max(300 - i * 20, 50);
    }
});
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
            <span v-if="isPlayer || isHostPlayer" class="text-sm font-semibold text-amber-400">
                {{ playerScore }} pts
            </span>
        </div>

        <!-- question and correct answer -->
        <h2 class="text-base font-bold text-center">{{ state.currentQuestion }}</h2>
        <h2 class="text-5xl font-bold text-center">{{ state.correctAnswer }}</h2>

        <!-- players answers for this round -->
        <div class="flex-1 flex justify-center w-full overflow-y-auto">
            <div class="flex flex-wrap gap-x-1.5 gap-y-2.5 justify-center max-w-4xl my-auto">
                <div
                    id="players-answered"
                    v-for="(entry, index) in playerAnswers"
                    :key="entry.name"
                    class="flex items-center justify-center gap-0.5 px-1 py-1 transition-all duration-700 ease-out w-36 md:w-48 rounded-full bg-white/5"
                    :class="index < visibleCount ? 'opacity-100 scale-100' : 'opacity-0 scale-75'"
                >
                    <span class="text-base text-gray-100 truncate">{{ entry.name }}</span>
                    <span
                        class="text-sm font-semibold rounded-full px-2 py-0.5 inline-flex items-center gap-1"
                        :class="answerClass(entry.answer)"
                    >
                        {{ entry.answer }}
                        <i
                            v-if="entry.answer === state.correctAnswer"
                            class="pi pi-bullseye text-red-500 bg-white rounded-full"
                        ></i>
                    </span>
                </div>
            </div>
        </div>

        <!-- next round button only for host -->
        <div class="flex-1 flex w-full items-center justify-center">
            <Transition name="fade">
                <Button
                    v-if="isHost && playerAnswers.length === visibleCount"
                    label="Next Round"
                    severity="success"
                    class="w-full max-w-xs"
                    @click="nextRound"
                />
            </Transition>
        </div>
    </div>
</template>

<style scoped>
.fade-enter-active {
    transition: all 0.7s ease-out;
}

.fade-enter-from {
    opacity: 0;
    transform: scale(0.75);
    pointer-events: none;
}
</style>
