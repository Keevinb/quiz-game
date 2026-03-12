import { api } from "@/services/api";
import { joinRoom } from "@/services/socket";
import {
    answeredPlayers,
    gameState,
    hasAnswered,
    isHost,
    isHostPlayer,
    yourPlayerId,
} from "@/stores/state";
import AdminDashboardView from "@/views/admin/AdminDashboardView.vue";
import AdminLoginView from "@/views/admin/AdminLoginView.vue";
import GameView from "@/views/GameView.vue";
import HomeView from "@/views/HomeView.vue";
import JoinView from "@/views/JoinView.vue";
import LobbyView from "@/views/LobbyView.vue";
import type { RejoinGameResponse, RejoinLobbyResponse } from "@shared/game/api";
import {
    createRouter,
    createWebHistory,
    START_LOCATION,
    type NavigationGuardNext,
    type RouteLocationNormalizedGeneric,
    type RouteLocationNormalizedLoadedGeneric,
} from "vue-router";

const routes = [
    { path: "/", component: HomeView },
    { path: "/join/:code", component: JoinView },
    { path: "/lobby/:code", component: LobbyView, beforeEnter: reconnectLobby },
    { path: "/game/:code", component: GameView, beforeEnter: reconnectGame },
    { path: "/login", component: AdminLoginView, beforeEnter: isAdminLoggedIn },
    { path: "/admin", component: AdminDashboardView, beforeEnter: adminAuthentication },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

async function reconnectLobby(
    to: RouteLocationNormalizedGeneric,
    from: RouteLocationNormalizedLoadedGeneric,
    next: NavigationGuardNext,
) {
    const refreshOrInitialLoad = from === START_LOCATION;
    if (refreshOrInitialLoad) {
        const code = to.params.code as string;
        if (code) {
            try {
                const response = await api.post(`/game/rejoin-lobby/${code}`);
                if (response.status === 200) {
                    const data = response.data as RejoinLobbyResponse;
                    joinRoom(code, data.playerId);
                    yourPlayerId.value = data.playerId;
                    gameState.value = data.clientState;
                    isHost.value = data.isHost;
                    isHostPlayer.value = data.isHostPlayer;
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
}

async function reconnectGame(
    to: RouteLocationNormalizedGeneric,
    from: RouteLocationNormalizedLoadedGeneric,
    next: NavigationGuardNext,
) {
    const refreshOrInitialLoad = from === START_LOCATION;
    if (refreshOrInitialLoad) {
        const code = to.params.code as string;
        if (code) {
            try {
                const response = await api.post(`/game/rejoin-game/${code}`);
                if (response.status === 200) {
                    const data = response.data as RejoinGameResponse;
                    joinRoom(code, data.playerId);
                    yourPlayerId.value = data.playerId;
                    gameState.value = data.clientState;
                    isHost.value = data.isHost;
                    isHostPlayer.value = data.isHostPlayer;
                    hasAnswered.value = data.hasAnswered;
                    answeredPlayers.value = new Set(data.answeredPlayers);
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
}

async function adminAuthentication(
    to: RouteLocationNormalizedGeneric,
    from: RouteLocationNormalizedLoadedGeneric,
    next: NavigationGuardNext,
) {
    // We dont want to run middleware if we was redirected from or pushed from /login
    if (to.redirectedFrom?.path === "/login" || from.path === "/login") return next();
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
}

async function isAdminLoggedIn(
    to: RouteLocationNormalizedGeneric,
    from: RouteLocationNormalizedLoadedGeneric,
    next: NavigationGuardNext,
) {
    //We dont want to run middleware if we was redirected from or pushed from /admin
    if (to.redirectedFrom?.path === "/admin" || from.path === "/admin") return next();
    try {
        const response = await api.get("/admin/is-logged-in");
        if (response.status === 200) {
            if (response.data) {
                return next({ path: "/admin" });
            } else {
                return next();
            }
        } else {
            return next();
        }
    } catch (error) {
        console.log(error);
        return next();
    }
}

export default router;
