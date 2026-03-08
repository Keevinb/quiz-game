<script setup lang="ts">
import { toastEvent } from "@/stores/toast";
import { ref } from "vue";

const props = defineProps<{ code: string }>();
const copied = ref(false);
const clicked = ref(false);

const baseURL = window.location.origin;
const joinURL = baseURL + "/join/" + props.code;

// TODO: make alternative that works over HTTP
function copyCode() {
    navigator.clipboard
        .writeText(joinURL)
        .then(() => {
            copied.value = true;
            clicked.value = true;
            setTimeout(() => (copied.value = false), 3000);
            setTimeout(() => (clicked.value = false), 150);
        })
        .catch(
            () =>
                (toastEvent.value = {
                    severity: "warn",
                    summary: "Warning",
                    detail: "Failed to copy code",
                }),
        );
}
</script>

<template>
    <span
        class="flex font-mono text-5xl md:text-7xl transition transform hover:scale-105 cursor-pointer font-semibold"
        :class="clicked ? 'text-green-500' : 'text-gray-50'"
        @click="copyCode"
    >
        {{ code }}
        <i :class="copied ? 'pi pi-check-square text-green-500' : 'pi pi-clone text-gray-300'"></i>
    </span>
</template>
