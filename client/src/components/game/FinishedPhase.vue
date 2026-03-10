<script setup lang="ts">
import { isLeaving, useLeaveGame } from "@/composables/leaveGame";
import { api } from "@/services/api";
import { gameState } from "@/stores/state";
import { PlayerStatus } from "@shared/game/model";
import type { QuizFinished } from "@shared/game/quiz";
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

const props = defineProps<{ state: QuizFinished }>();

const route = useRoute();
const router = useRouter();

const leaveGame = useLeaveGame();

// sort players from highest to lowest score, lowest score = winner
const rankedPlayers = computed(() => {
    return [...props.state.players]
        .filter((p) => p.status === PlayerStatus.Playing)
        .sort((a, b) => a.score - b.score);
});

// animate in players final scores 1-by-1, from last place to 4th place, then podium for top 3
const visibleCount = ref(0);
const podiumCount = ref(0);
const showButton = ref(false);

onMounted(() => {
    const players = rankedPlayers.value;
    const bottomPlayers = players.slice(3);
    const bottomCount = bottomPlayers.length;

    for (let i = 0; i < bottomCount; i++) {
        setTimeout(
            () => {
                visibleCount.value = i + 1;
            },
            i * Math.max(200 - i * 20, 50),
        );
    }

    const lastReavealTime =
        bottomCount > 0 ? (bottomCount - 1) * Math.max(200 - (bottomCount - 1) * 20, 50) : 0;

    setTimeout(() => {
        podiumCount.value = 1;
    }, lastReavealTime + 600);

    setTimeout(() => {
        podiumCount.value = 2;
    }, lastReavealTime + 900);

    setTimeout(() => {
        podiumCount.value = 3;
    }, lastReavealTime + 1200);

    setTimeout(() => {
        showButton.value = true;
    }, lastReavealTime + 1800);
});

function isVisible(index: number) {
    const bottomCount = rankedPlayers.value.length - 3;
    return index >= bottomCount - visibleCount.value;
}

async function playAgain() {
    const code = route.params.code;

    try {
        await api.post(`/game/play-again/${code}`);
        gameState.value.currentRoundIndex = 0;

        // allow navigation via play again button
        isLeaving.value = true;
        router.push(`/lobby/${code}`);
        setTimeout(() => {
            isLeaving.value = false;
        }, 200);
    } catch {
        // allow navigation via play again button
        isLeaving.value = true;
        router.push(`/lobby/${code}`);
        setTimeout(() => {
            isLeaving.value = false;
        }, 200);
    }
}

function home() {
    leaveGame({ skipConfirm: true });
}
</script>

<template>
    <div class="flex flex-col h-full p-2 gap-1">
        <!-- podium stuff for top 3 players -->
        <div class="flex flex-col items-center gap-1 pt-4">
            <div
                id="first-place"
                class="flex flex-col items-center gap-1 transition-all duration-700 ease-out"
                :class="podiumCount >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
            >
                <i class="pi pi-trophy text-4xl! text-yellow-400"></i>
                <span
                    class="font-bold text-gray-100 text-2xl bg-yellow-400/50 rounded-full px-10 py-0.5"
                >
                    {{ rankedPlayers[0]?.name }}</span
                >
                <span class="font-semibold text-amber-400 text-xl">{{
                    rankedPlayers[0]?.score
                }}</span>
            </div>

            <div
                v-if="rankedPlayers.length >= 2"
                class="flex justify-center gap-6"
                :class="rankedPlayers.length === 2 ? 'mt-6' : '-mt-6'"
            >
                <div
                    id="second-place"
                    class="flex flex-col items-center gap-1 w-28 transition-all duration-700 ease-out"
                    :class="
                        podiumCount >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    "
                >
                    <i class="pi pi-trophy text-2xl! text-gray-300"></i>
                    <span
                        class="font-bold text-gray-100 text-xl bg-gray-300/50 rounded-full px-4 py-0.5"
                    >
                        {{ rankedPlayers[1]?.name }}</span
                    >
                    <span class="font-semibold text-amber-400 text-lg">{{
                        rankedPlayers[1]?.score
                    }}</span>
                </div>

                <div
                    id="third-place"
                    v-if="rankedPlayers.length >= 3"
                    class="flex flex-col items-center gap-1 w-28 transition-all duration-700 ease-out mt-2"
                    :class="
                        podiumCount >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    "
                >
                    <i class="pi pi-trophy text-xl! text-amber-600"></i>
                    <span
                        class="font-bold text-gray-100 text-lg bg-amber-600/50 rounded-full px-2 py-0.5"
                    >
                        {{ rankedPlayers[2]?.name }}</span
                    >
                    <span class="font-semibold text-amber-400 text-base">{{
                        rankedPlayers[2]?.score
                    }}</span>
                </div>
            </div>
        </div>

        <!-- palyers 4th and lower -->
        <div class="min-h-0 flex justify-center w-full overflow-y-auto">
            <div class="flex flex-wrap justify-center gap-x-1.5 gap-y-2.5 pt-2 max-w-3xl">
                <div
                    v-for="(player, index) in rankedPlayers.slice(3)"
                    :key="player.id"
                    class="flex items-center gap-0.5 px-1 py-1 w-40 md:w-48 rounded-full bg-white/5 transition-all duration-500 ease-out"
                    :class="isVisible(index) ? 'opacity-100 scale-100' : 'opacity-0 scale-75'"
                >
                    <span class="text-sm text-gray-100 w-5 text-right">{{ index + 4 }}.</span>
                    <span class="text-base text-gray-100 truncate">{{ player.name }}</span>
                    <span
                        class="text-sm font-semibold text-amber-400 bg-amber-400/10 rounded-full px-2 py-0.5 shrink-0"
                        >{{ player.score }}
                    </span>
                </div>
            </div>
        </div>

        <!-- play again button that takes players back to lobby and home button -->
        <div class="flex flex-col flex-1 w-full items-center justify-center">
            <Transition name="fade">
                <Button
                    v-if="showButton"
                    label="Play Again"
                    severity="success"
                    class="w-full max-w-xs"
                    @click="playAgain"
                />
            </Transition>
            <Transition>
                <Button
                    v-if="showButton"
                    label="Home"
                    severity="info"
                    class="w-full max-w-40 mt-5"
                    @click="home"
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
