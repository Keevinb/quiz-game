<script setup lang="ts">
import { watch } from "vue";
import { Toast, useToast } from "primevue";
import { toastEvent } from "./stores/toast";

const toast = useToast();

watch(toastEvent, (event) => {
    if (event) toast.add({ ...event, life: 5000 });
});
</script>

<template>
    <Toast
        :pt="{
            root: { style: 'max-width: 90vw' },
            detail: { style: 'word-break: break-word' },
        }"
    />
    <RouterView class="h-screen" />
    <ConfirmDialog />
</template>

<style scoped></style>
