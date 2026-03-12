import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "@/services/api";
import { toastEvent } from "@/stores/toast";

// Mock the toast store
vi.mock("@/stores/toast", () => ({
    toastEvent: { value: null }
}));

describe("API Interceptor", () => {
    beforeEach(() => {
        // Reset the toast before each test
        toastEvent.value = null;
    });

    it("passes successful responses through untouched", async () => {
        const mockData = { data: "success" };
        
        // Mock a 200 response
        vi.spyOn(api, 'get').mockResolvedValueOnce({ data: mockData });

        const response = await api.get("/test");
        
        expect(response.data).toEqual( mockData );
        expect(toastEvent.value).toBeNull();
    });

    it("updates the toast store when the error handler is triggered", async () => {
        // Dig into the axios instance to find the response interceptor
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const responseInterceptor = (api.interceptors.response as any).handlers[0];
        const errorHandler = responseInterceptor.rejected;

        const mockError = {
            response: {
                data: { error: "Custom Server Error" },
                status: 400
            },
            message: "Request failed"
        };

        // Manually call the 'rejected' function of the interceptor
        try {
            await errorHandler(mockError);
        // oxlint-disable-next-line no-unused-vars
        } catch (e) {
            // This is expected
        }

        expect(toastEvent.value).toEqual({
            severity: "error",
            summary: "Error",
            detail: "Custom Server Error"
        });
    });

    it("uses the fallback error message when no response data exists", async () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const responseInterceptor = (api.interceptors.response as any).handlers[0];
        const errorHandler = responseInterceptor.rejected;

        const mockError = {
            message: "Network Timeout",
            response: undefined
        };

        try {
            await errorHandler(mockError);
        // oxlint-disable-next-line no-unused-vars
        } catch (e) {
            // This is expected
        }

        expect(toastEvent.value?.detail).toBe("Network Timeout");
    });
});