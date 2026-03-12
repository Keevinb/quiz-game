<script setup lang="ts">
import { CODE_ALPHABET, CODE_LENGTH } from "@shared/constants";
import { computed, ref } from "vue";

const visible = defineModel({ required: true, default: false });
const emit = defineEmits(["join"]);
const playerName = ref("");
const code = ref("");

const isCodeValid = ref(true);

const isPlayerNameValid = ref(true);

const canJoin = computed(() => {
    return isCodeValid.value && isPlayerNameValid.value;
});

function checkIsValid() {
    const regexPattern = new RegExp(`^[${CODE_ALPHABET}]+$`);
    isCodeValid.value = code.value.length === CODE_LENGTH && regexPattern.test(code.value);
    isPlayerNameValid.value = playerName.value.trim().length > 0 && playerName.value.length <= 10;
}

function handleJoin() {
    checkIsValid();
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
    <Dialog v-model:visible="visible" @keypress="handleEnter">
        <span class="text-surface-500 dark:text-surface-400 block mb-8"
            >Enter your name and code to join a game</span
        >
        <div class="flex items-center justify-center gap-4 mb-4">
            <IftaLabel>
                <InputText
                    v-model="playerName"
                    :aria-multiline="false"
                    required
                    id="playername"
                    class="w-full"
                    autocomplete="off"
                    :invalid="!isPlayerNameValid"
                />
                <label for="playername" class="font-semibold w-24">Player Name</label>
                <Message v-if="!isPlayerNameValid" severity="error" variant="simple" size="small"
                    >Player name is required</Message
                >
            </IftaLabel>
        </div>
        <div class="flex items-center justify-center gap-4 mb-2">
            <IftaLabel>
                <InputText
                    v-model="code"
                    :aria-multiline="false"
                    required
                    id="code"
                    class="w-full"
                    inputmode="numeric"
                    :minlength="CODE_LENGTH"
                    :maxlength="CODE_LENGTH"
                    :invalid="!isCodeValid"
                />
                <label for="code" class="font-semibold w-24">Code</label>
                <Message v-if="!isCodeValid" severity="error" variant="simple" size="small"
                    >Code must consist of 4 numbers</Message
                >
            </IftaLabel>
        </div>
        <template #footer>
            <Button label="Cancel" text severity="secondary" @click="visible = false" />
            <Button label="Join" @click="handleJoin()" autofocus />
        </template>
    </Dialog>
</template>
