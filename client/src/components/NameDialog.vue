<script setup lang="ts">
import { ref } from "vue";

const visible = defineModel({ required: true, default: false });
const props = defineProps<{ closable: boolean }>();
const emit = defineEmits(["submit"]);
const playerName = ref("");

const isValid = ref(true);

function checkIsValid() {
    isValid.value = playerName.value.trim().length > 0;
}

function handleSubmit() {
    checkIsValid();
    if (!isValid.value) return;
    emit("submit", playerName.value);
}
function handleEnter(event: KeyboardEvent) {
    if (event.key === "Enter") {
        handleSubmit();
    }
}
</script>

<template>
    <Dialog v-model:visible="visible" :closable="props.closable">
        <span class="block mb-8"> Enter your name </span>
        <div class="flex items-center gap-4 mb-4">
            <IftaLabel>
                <InputText
                    v-model="playerName"
                    @keydown="handleEnter"
                    :aria-multiline="false"
                    required
                    id="name"
                    class="w-full"
                    autocomplete="off"
                    :invalid="!isValid"
                />
                <label for="name" class="font-semibold w-24">Name</label>
                <Message v-if="!isValid" severity="error" variant="simple" size="small"
                    >Player name is required</Message
                >
            </IftaLabel>
        </div>
        <template #footer>
            <Button label="Cancel" text severity="secondary" @click="visible = false" />
            <Button label="Continue" @click="handleSubmit()" raised :disabled="!isValid" />
        </template>
    </Dialog>
</template>

<style></style>
