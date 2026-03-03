<script setup lang="ts">
import { computed, ref } from "vue";

const visible = defineModel({ required: true, default: false });
const emit = defineEmits(["submit"]);
const playerName = ref("");

const isValid = computed(() => playerName.value.trim().length > 0);

function handleSubmit() {
    if (!isValid.value) return;
    visible.value = false;
    emit("submit", playerName.value);
}
function handleEnter(event: KeyboardEvent) {
    if (event.key === "Enter") {
        handleSubmit();
    }
}
</script>

<template>
    <Dialog v-model:visible="visible">
        <span class="block mb-8"> Enter your name </span>
        <div class="flex items-center gap-4 mb-4">
            <InputText
                v-model="playerName"
                class="flex-auto"
                autocomplete="off"
                placeholder="Player name"
                :invalid="playerName.length > 0 && !isValid"
                @keypress="handleEnter"
            />
        </div>
        <template #footer>
            <Button label="Cancel" text severity="secondary" @click="visible = false" />
            <Button
                label="Continue"
                @click="handleSubmit()"
                raised
                :disabled="!isValid"
                autofocus
            />
        </template>
    </Dialog>
</template>

<style></style>
