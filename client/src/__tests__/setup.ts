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
    },
    Textarea: {
        template:
            '<textarea :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
        props: ["modelValue"],
    },
    InputNumber: {
        template:
            '<input type="number" :value="modelValue" @input="$emit(\'update:modelValue\', Number($event.target.value))" />',
        props: ["modelValue"],
    },
    Select: {
        template: `
            <select :value="modelValue" @change="$emit('update:modelValue', $event.target.value)">
                <option v-for="opt in options" :key="opt" :value="opt">{{ opt }}</option>
            </select>
        `,
        props: ["modelValue", "options"],
    },
    Button: {
        template: "<button><slot />{{label}}</button>",
        props: ["label"],
    },
    IftaLabel: {
        template: '<div :id="$attrs.id"><slot /></div>',
    },
    InputText: {
        template: `
        <input 
            :id="$attrs.id" 
            :value="modelValue" 
            @input="$emit('update:modelValue', $event.target.value)" 
        />`,
        props: ["modelValue"],
        emits: ["update:modelValue"],
    },
    Listbox: {
        template: '<div id="listbox"><slot name="option" v-for="q in options" :option="q" /></div>',
        props: ["options"],
    },
    Message: {
        template: '<p id="message"><slot /></p>',
    },
    Accordion: {
        template: "<div><slot /></div>",
    },
    AccordionPanel: {
        template: "<div><slot /></div>",
    },
    AccordionHeader: {
        template: "<button><slot /></button>",
    },
    AccordionContent: {
        template: "<div><slot /></div>",
    },
};
