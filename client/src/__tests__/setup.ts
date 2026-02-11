// tests/setup.ts
import { config } from "@vue/test-utils";
import PrimeVue from "primevue/config";

config.global.plugins = [PrimeVue];

config.global.stubs = {
    Dialog: {
        template: `
            <div class="p-dialog" v-if="visible">
                <slot />
                <slot name="footer" />
            </div>
        `,
        props: ["visible"],
    },
};
