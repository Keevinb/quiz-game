import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import PrimeVue from "primevue/config";
import Aura from "@primeuix/themes/aura";
import ConfirmationService from "primevue/confirmationservice";
import { ToastService } from "primevue";

const app = createApp(App);

app.use(router);
app.use(ConfirmationService);
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            prefix: "p",
            darkModeSelector: '.my-app-dark',
            cssLayer: false,
        },

    },
});
app.use(ToastService);

app.mount("#app");
