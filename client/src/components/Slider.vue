<script setup lang="ts">
const score = defineModel<number>({ default: 50 });
</script>

<template>
    <div class="relative mb-6 w-124">
        <label for="labels-range-input" class="sr-only">Labels range</label>
        <input
            id="labels-range-input"
            type="range"
            v-model="score"
            min="0"
            max="100"
            class="w-full h-2 bg-emerald-400 rounded-full appearance-none cursor-pointer"
        />
        <span class="text-sm text-body absolute start-0 -bottom-6">0</span>

        <span class="text-sm text-body absolute end-0 -bottom-6">100</span>
    </div>
</template>
