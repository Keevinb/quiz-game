<script setup lang="ts">
import PlayerList from "@/components/PlayerList.vue";
import GameCodeBox from "@/components/GameCodeBox.vue";
import { api } from "@/services/api";
import { gameState } from "@/stores/state";
import { useRoute } from "vue-router";
import { ref } from "vue";
import GameSettingsComponent from "@/components/GameSettingsComponent.vue";

const route = useRoute();
const code = route.params.code as string;
const numQuestions = ref(10);
const questionTime = ref(30);

function startGame() {
    api.post(`/game/start/${code}`);
}
</script>

<template>
    <div class="flex flex-col items-center justify-center p-5 gap-y-3 h-screen">
        <GameCodeBox :code="code" />
        <GameSettingsComponent v-model:questions="numQuestions" v-model:time="questionTime"/>
        <PlayerList :players="gameState.players" />
        <Button @click="startGame()">Start game</Button>
    </div>
</template>

<style></style>
