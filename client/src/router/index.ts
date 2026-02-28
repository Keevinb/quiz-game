import { api } from "@/services/api";
import AdminDashboardView from "@/views/admin/AdminDashboardView.vue";
import AdminLoginView from "@/views/admin/AdminLoginView.vue";
import GameView from "@/views/GameView.vue";
import HomeView from "@/views/HomeView.vue";
import LobbyView from "@/views/LobbyView.vue";
import { createRouter, createWebHistory } from "vue-router";

const routes = [
    { path: "/", component: HomeView },
    { path: "/lobby/:code", component: LobbyView },
    { path: "/game/:code", component: GameView },
    { path: "/login", component: AdminLoginView },
    { path: "/admin", component: AdminDashboardView, meta: { requiresAuth: true } },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

router.beforeEach(async (to, from, next) => {
    if (!to.meta.requiresAuth) {
        return next();
    }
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
});

export default router;
