<script setup lang="ts">
import { ref } from "vue";

const { code } = defineProps<{ code: string }>();
const copied = ref(false);

function copyCode() {
    navigator.clipboard
        .writeText(code)
        .then(() => {
            copied.value = true;
            setTimeout(() => (copied.value = false), 1500);
        })
        .catch(() => alert("Failed to copy code!"));
}
</script>

<template>
    <span
        class="font-mono text-5xl transition transform hover:scale-105 cursor-pointer"
        @click="copyCode"
    >
        {{ code }}
    </span>

    <span v-if="copied" class="text-green-500 text-lg mt-2">Copied!</span>
    <span v-else class="text-gray-400 text-lg mt-2">Click to copy</span>
</template>
