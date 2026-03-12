import { ref } from "vue";

/**
 * Reactive event used to trigger toast notifications across the app.
 *
 * @remarks
 * Components can watch this ref to display or clear toast messages.
 */
export const toastEvent = ref<{ severity: string; summary: string; detail: string } | null>(null);
