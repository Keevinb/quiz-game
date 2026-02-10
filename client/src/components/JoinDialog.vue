<script setup lang="ts">
import { CODE_LENGTH } from "@shared/constants";
import { ref } from "vue";

const visible = defineModel({ required: true, default: false });
const emit = defineEmits(["join"]);
const username = ref("");
const code = ref("");
function handleJoin() {
    visible.value = false;
    emit("join", username.value, code.value);
}
</script>

<template>
    <Dialog v-model:visible="visible">
        <span class="text-surface-500 dark:text-surface-400 block mb-8"
            >Enter your name and code to join a game</span
        >
        <div class="flex items-center gap-4 mb-4">
            <InputText
                id="username"
                v-model="username"
                class="flex-auto"
                autocomplete="off"
                placeholder="Username"
            />
        </div>
        <div class="flex items-center gap-4 mb-2">
            <InputText
                id="code"
                v-model="code"
                class="flex-auto"
                autocomplete="off"
                placeholder="Game code"
                inputmode="numeric"
                :minlength="CODE_LENGTH"
                :maxlength="CODE_LENGTH"
            />
        </div>
        <template #footer>
            <Button label="Cancel" text severity="secondary" @click="visible = false" autofocus />
            <Button
                label="Join"
                variant="outlined"
                severity="secondary"
                @click="handleJoin()"
                autofocus
            />
        </template>
    </Dialog>
</template>
