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
    return playerName.value.trim().length > 0;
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

function scanQRCode() {
    //TODO: Implement flow for opening up camera and scanning qrcode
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
                placeholder="player name"
                :invalid="playerName.length > 0 && !isPlayerNameValid"
            />
        </div>
        <div class="flex items-center gap-4 mb-2" @keypress="handleEnter">
            <div
                class="rounded-md border transition-colors border-(--p-inputtext-border-color) hover:border-(--p-inputtext-hover-border-color) w-full flex focus-within:border-primary focus-within:hover:border-primary shadow-(--p-inputtext-shadow)"
            >
                <InputText
                    id="code"
                    v-model="code"
                    class="flex-auto"
                    autocomplete="off"
                    placeholder="Game code"
                    inputmode="numeric"
                    :minlength="CODE_LENGTH"
                    :maxlength="CODE_LENGTH"
                    :invalid="code.length > 0 && !isCodeValid"
                    style="
                        border: none;
                        box-shadow: none;
                        border-top-right-radius: 0;
                        border-bottom-right-radius: 0;
                    "
                />
                <button
                    class="justify-end rounded-r-md w-10 bg-black text-gray-400 hover:text-gray-500"
                    @click="scanQRCode()"
                >
                    <span class="pi pi-qrcode" />
                </button>
            </div>
        </div>
        <template #footer>
            <Button label="Cancel" text severity="secondary" @click="visible = false" />
            <Button label="Join" @click="handleJoin()" autofocus raised :disabled="!canJoin" />
        </template>
    </Dialog>
</template>
