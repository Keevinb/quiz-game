import { api } from "@/services/api";
import { joinRoom } from "@/services/socket";
import { gameState, isHost, yourPlayerId } from "@/stores/state";
import AdminDashboardView from "@/views/admin/AdminDashboardView.vue";
import AdminLoginView from "@/views/admin/AdminLoginView.vue";
import GameView from "@/views/GameView.vue";
import HomeView from "@/views/HomeView.vue";
import LobbyView from "@/views/LobbyView.vue";
import type { RejoinResponse } from "@shared/game/api";
import { createRouter, createWebHistory, START_LOCATION } from "vue-router";

const routes = [
    { path: "/", component: HomeView },
    { path: "/lobby/:code", component: LobbyView, meta: { requiresSync: true, lobby: true } },
    { path: "/game/:code", component: GameView, meta: { requiresSync: true } },
    { path: "/login", component: AdminLoginView },
    { path: "/admin", component: AdminDashboardView, meta: { requiresAuth: true } },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

router.beforeEach(async (to, from, next) => {
    const initialLoad = from === START_LOCATION;

    if (to.meta.requiresAuth) {
        try {
            const response = await api.post("/admin/verify");
            if (response.status === 204) {
                return next();
            } else {
                return next({ path: "/login" });
            }
        } catch (error) {
            console.log(error);
            return next({ path: "/login" });
        }
    } else if (to.meta.requiresSync && initialLoad && to.meta.lobby) {
        //TODO: Maybe change this to some sort of cleaner middleware
        const code = to.params.code as string;
        if (code) {
            try {
                const response = await api.post(`/game/rejoin/${code}`);
                if (response.status === 200) {
                    const data = response.data as RejoinResponse;
                    joinRoom(code, data.playerId);
                    yourPlayerId.value = data.playerId;
                    gameState.value = data.clientState;
                    isHost.value = data.isHost;
                    return next();
                } else {
                    return next({ path: "/" });
                }
            } catch (error) {
                console.log(error);
                return next({ path: "/" });
            }
        }
        return next({ path: "/" });
    } else {
        return next();
    }
});

export default router;
