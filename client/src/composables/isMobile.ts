import { ref, onMounted, onUnmounted } from "vue";

export function useIsMobile(breakpoint: number = 640) {
    const isMobile = ref(window.innerWidth < breakpoint);

    function update() {
        isMobile.value = window.innerWidth < breakpoint;
    }

    onMounted(() => window.addEventListener("resize", update));
    onUnmounted(() => window.removeEventListener("resize", update));

    return isMobile;
}
