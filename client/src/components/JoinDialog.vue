<script setup lang="ts">
import { CODE_ALPHABET, CODE_LENGTH } from "@shared/constants";
import { computed, ref } from "vue";

const visible = defineModel({ required: true, default: false });
const emit = defineEmits(["join"]);
const playerName = ref("");
const code = ref("");

const isCodeValid = computed(() => {
    const regexPattern = new RegExp(`^[${CODE_ALPHABET}]+$`);
    return code.value.length === CODE_LENGTH && regexPattern.test(code.value);
});

const isPlayerNameValid = computed(() => {
    return playerName.value.trim().length > 0 && playerName.value.length <= 10;
});

const canJoin = computed(() => {
    return isCodeValid.value && isPlayerNameValid.value;
});

function handleJoin() {
    if (!canJoin.value) return;
    visible.value = false;
    emit("join", playerName.value, code.value);
}

function handleEnter(event: KeyboardEvent) {
    if (event.key === "Enter") {
        handleJoin();
    }
}
</script>

<template>
    <Dialog v-model:visible="visible">
        <span class="text-surface-500 dark:text-surface-400 block mb-8"
            >Enter your name and code to join a game</span
        >
        <div class="flex items-center gap-4 mb-4" @keypress="handleEnter">
            <InputText
                id="playername"
                v-model="playerName"
                class="flex-auto"
                autocomplete="off"
                placeholder="Player Name"
                :invalid="!isPlayerNameValid"
            />
        </div>
        <div class="flex items-center gap-4 mb-2" @keypress="handleEnter">
            <InputText
                id="code"
                v-model="code"
                class="flex-auto"
                autocomplete="off"
                placeholder="Game Code"
                inputmode="numeric"
                :minlength="CODE_LENGTH"
                :maxlength="CODE_LENGTH"
                :invalid="code.length > 0 && !isCodeValid"
            />
        </div>
        <template #footer>
            <Button label="Cancel" text severity="secondary" @click="visible = false" />
            <Button label="Join" @click="handleJoin()" autofocus raised :disabled="!canJoin" />
        </template>
    </Dialog>
</template>
