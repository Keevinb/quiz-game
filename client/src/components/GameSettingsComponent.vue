<script setup lang="ts">

const questions = defineModel<number>('questions')
const time = defineModel<number>('time')


</script>

<template>
    <div class="flex flex-wrap m-12">
        <span class="text 2-xl">❓</span>
        <input
            type="number"
            min="1"
            max="50"
            v-model.number="questions"
            class=" text-center text-lg focus:outline-none "
        />
        <span class="text 2-xl">🕓</span>
        <input
            type="number"
            min="5"
            max="90"
            step="5"
            v-model.number="time"
            class=" text-lg focus:outline-none"
        />
    </div>
</template>
