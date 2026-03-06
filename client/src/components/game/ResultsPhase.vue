<script setup lang="ts">
import { api } from "@/services/api";
import { isHost, yourPlayerId } from "@/stores/state";
import type { QuizResults } from "@shared/game/quiz";
import { computed, ref, watch } from "vue";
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

// for animation/transition
const visibleAnswers = ref<{ name: string; answer: number }[]>([]);

// to make answers visible one by one
watch(
    playerAnswers,
    (answers) => {
        visibleAnswers.value = [];
        answers.forEach((entry, i) => {
            setTimeout(
                () => {
                    visibleAnswers.value.push(entry);
                },
                Math.max(i * (300 - i * 20), 50),
            );
        });
    },
    { immediate: true },
);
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
            <span class="text-sm font-semibold text-amber-400"> {{ playerScore }} pts </span>
        </div>

        <!-- question and correct answer -->
        <h2 class="text-base font-bold text-center">{{ state.currentQuestion }}</h2>
        <h2 class="text-5xl font-bold text-center">{{ state.correctAnswer }}</h2>

        <!-- players answers for this round -->
        <div class="flex-1 flex items-center justify-center w-full">
            <div class="flex flex-wrap gap-3 justify-center">
                <div
                    v-for="(entry, index) in playerAnswers"
                    :key="entry.name"
                    class="flex items-center gap-1.5 px-2 py-1 transition-all duration-700 ease-out"
                    :class="
                        index < visibleAnswers.length
                            ? 'opacity-100 scale-100'
                            : 'opacity-0 scale-75'
                    "
                >
                    <span class="text-lg text-gray-100">{{ entry.name }}</span>
                    <span
                        class="text-lg font-semibold rounded-full px-2 py-0.5"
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
                    v-if="isHost && playerAnswers.length === visibleAnswers.length"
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
}
</style>
