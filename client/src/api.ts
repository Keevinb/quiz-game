import axios from "axios";
import { toastEvent } from "./toast";

export const api = axios.create({
    baseURL: import.meta.env.VITE_SERVER_URL,
    withCredentials: true,
});

// middleware/interceptors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.error || error.message || "Something went wrong";
        toastEvent.value = { severity: "error", summary: "Error", detail: message };
        return Promise.reject(error);
    },
);
