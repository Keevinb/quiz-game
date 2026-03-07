<template>
    <div class="bg-white m-1 p-2 shadow-surface-700 border-surface-700" @click="emit('click')">
        <qrcode-vue
            class="w-full h-full max-w-full max-h-full"
            :value="props.value"
            :render-as="renderAs"
        />
    </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import QrcodeVue from "qrcode.vue";
import type { RenderAs } from "qrcode.vue";

const props = defineProps<{ value: string }>();
const emit = defineEmits(["click"]);
const renderAs = ref<RenderAs>("svg");
</script>
