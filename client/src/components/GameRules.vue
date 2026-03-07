<script setup lang="ts"></script>

<template>
    <Accordion>
        <AccordionPanel value="0">
            <AccordionHeader>How it works</AccordionHeader>
            <AccordionContent>
                <div class="flex flex-col text-center text-sm">
                    <div>
                        <i class="pi pi-hashtag text-emerald-400 text-lg"></i>
                        <p>
                            Every answer is a number between
                            <span class="text-amber-400 font-bold">0</span> and
                            <span class="text-amber-400 font-bold">100</span>
                        </p>
                    </div>
                    <Divider />
                    <div>
                        <i class="pi pi-arrows-h text-sky-400 text-lg"></i>
                        <p>Your score is your distance from the correct answer</p>
                    </div>
                    <Divider />
                    <div>
                        <i class="pi pi-trophy text-yellow-400 text-lg"></i>
                        <p>Lowest score wins - like golf</p>
                    </div>
                    <Divider />
                    <div>
                        <i class="pi pi-bullseye text-red-400 text-lg"></i>
                        <p>
                            Correct guess gives
                            <span class="text-amber-400 font-bold">-10 points</span>
                        </p>
                    </div>
                </div>
            </AccordionContent>
        </AccordionPanel>
    </Accordion>
</template>

<style scoped>
:deep(.p-accordionheader) {
    background: transparent !important;
    padding: 0.5rem 0.75rem;
    justify-content: center;
    color: inherit;
}

:deep(.p-accordionheader-toggle-icon) {
    color: inherit;
}

:deep(.p-accordioncontent-content) {
    background: transparent;
    padding: 0.5rem 0.75rem;
}

:deep(.p-accordionpanel) {
    border-color: #4b5563;
    border: none;
}
</style>
