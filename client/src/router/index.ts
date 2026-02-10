import GameView from "@/views/GameView.vue";
import HomeView from "@/views/HomeView.vue";
import LobbyView from "@/views/LobbyView.vue";
import { createRouter, createWebHistory } from "vue-router";

const routes = [
    { path: "/", component: HomeView },
    { path: "/lobby/:code", component: LobbyView },
    { path: "/game/:code", component: GameView },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

export default router;
