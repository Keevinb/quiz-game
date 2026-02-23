<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { api } from "@/api";
import router from "@/router";

const vibratingAnimation = {
    keyframes: [
        { transform: "translateX(0px)" },
        { transform: "translateX(-10px)" },
        { transform: "translateX(10px)" },
        { transform: "translateX(-10px)" },
        { transform: "translateX(10px)" },
        { transform: "translateX(0px)" },
    ],
    options: {
        duration: 300,
        iterations: 1,
        easing: "ease-in-out",
    },
};

const username = ref("");
const emptyUsername = ref(false);
const password = ref("");
const emptyPassword = ref(false);
const invalidCredentials = ref(false);

onMounted(() => {
    api.post("admin/verify").then((response) => {
        if (response.status === 200) {
            router.push("/admin");
        }
    });
});

function EmptyInput(): boolean {
    if (username.value === "" && password.value === "") {
        document
            .getElementById("username")
            ?.animate(vibratingAnimation.keyframes, vibratingAnimation.options);
        document
            .getElementById("password")
            ?.animate(vibratingAnimation.keyframes, vibratingAnimation.options);
        emptyPassword.value = true;
        emptyUsername.value = true;
        return true;
    } else if (username.value === "") {
        document
            .getElementById("username")
            ?.animate(vibratingAnimation.keyframes, vibratingAnimation.options);
        emptyUsername.value = true;
        return true;
    } else if (password.value === "") {
        document
            .getElementById("password")
            ?.animate(vibratingAnimation.keyframes, vibratingAnimation.options);
        emptyPassword.value = true;
        return true;
    } else {
        return false;
    }
}

function onFormSubmit() {
    if (EmptyInput()) return;

    api.post("/admin/login", {
        username: username.value,
        password: password.value,
    })
        .then((response) => {
            invalidCredentials.value = false;
            const token = response.data.token;
            console.log(token);
            localStorage.setItem("admin_token", token);
            router.push("/admin");
        })
        .catch((error) => {
            invalidCredentials.value = true;
            console.log(error);
        });
}
function handleKeyPress(event: KeyboardEvent) {
    if (event.key === "Enter") {
        onFormSubmit();
    }
}

watch(username, () => {
    emptyUsername.value = false;
});

watch(password, () => {
    emptyPassword.value = false;
});
</script>

<template>
    <div
        class="flex flex-col justify-center items-center h-screen gap-4"
        @keypress="handleKeyPress"
    >
        <IftaLabel id="username">
            <InputText id="username" v-model="username" variant="filled" />
            <label for="username">Username</label>
            <Message v-if="emptyUsername" severity="error" size="small" variant="simple">
                Username is required.</Message
            >
        </IftaLabel>
        <IftaLabel id="password">
            <InputText id="password" type="password" v-model="password" variant="filled" />
            <label for="password">Password</label>
            <Message v-if="emptyPassword" severity="error" size="small" variant="simple">
                Username is required.</Message
            >
        </IftaLabel>
        <Button @click="onFormSubmit()">Login</Button>
        <Message v-if="invalidCredentials" severity="error" size="small" variant="simple">
            Invalid credentials.
        </Message>
    </div>
</template>

<style></style>
