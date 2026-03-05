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
    VirtualScroller: {
        template: `
              <div>
                <slot name="item" v-for="item in items" :item="item" :options="{} " />
              </div>
            `,
        props: ["items"],
    }
};
