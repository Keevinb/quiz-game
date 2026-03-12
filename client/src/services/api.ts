import { toastEvent } from "@/stores/toast";
import axios from "axios";

/**
 * Preconfigured Axios instance used for all HTTP requests to the backend API.
 */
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
