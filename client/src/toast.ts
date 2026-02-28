import { ref } from "vue";

export const toastEvent = ref<{ severity: string; summary: string; detail: string } | null>(null);
