import { api } from "@/services/api";
import { gameState, setDefaultState } from "@/stores/state";
import { useConfirm } from "primevue";
import { ref } from "vue";
import { useRouter } from "vue-router";

export const isLeaving = ref(false);

export function useLeaveGame() {
    const confirm = useConfirm();
    const router = useRouter();

    async function postLeave() {
        isLeaving.value = true;

        try {
            await api.post(`/game/leave/${gameState.value.code}`);
        } catch {} // still navigate to home if something went wrong

        setDefaultState();
        router.push("/");
        setTimeout(() => {
            isLeaving.value = false;
        }, 200);
    }

    function leaveGame(opts?: { skipConfirm?: boolean }) {
        if (opts?.skipConfirm) {
            postLeave();
            return;
        }

        confirm.require({
            message: "Are you sure you want to leave?",
            header: "Leave game",
            icon: "pi pi-sign-out",
            acceptClass: "p-button-danger",
            accept: postLeave,
            reject: () => {},
            rejectClass: "p-button-text",
        });
    }

    return leaveGame;
}
