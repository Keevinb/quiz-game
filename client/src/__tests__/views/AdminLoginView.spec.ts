import { mount } from "@vue/test-utils";
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import AdminLoginView from "@/views/admin/AdminLoginView.vue";
import { api } from "@/services/api";
import router from "@/router";

//No coverage for animations because the mocking didn't work out as planned.

// Mock external dependencies
vi.mock("@/services/api", () => ({
    api: { post: vi.fn() },
}));

vi.mock("@/router", () => ({
    default: { push: vi.fn() },
}));

describe("AdminLoginView.vue", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("shows error messages when fields are empty", async () => {
        const wrapper = mount(AdminLoginView);

        const loginBtn = wrapper.find("button");
        await loginBtn.trigger("click");

        // Check if error messages appeared
        expect(wrapper.text()).toContain("Username is required.");
        expect(wrapper.text()).toContain("Password is required.");
    });

    it("calls API and redirects to admin on successful login", async () => {
        // Mock successful 204 response
        (api.post as Mock).mockResolvedValue({ status: 204 });

        const wrapper = mount(AdminLoginView);

        await wrapper.find("input#username").setValue("admin");
        await wrapper.find("input#password").setValue("password");

        const button = wrapper.find("button");
        await button.trigger("click");

        expect(wrapper.text()).not.toContain("Username is required.");
        expect(wrapper.text()).not.toContain("Password is required.");
        // Verify API was called
        expect(api.post).toHaveBeenCalledWith("/admin/login", {
            username: "admin",
            password: "password",
        });

        expect(router.push).toHaveBeenCalled();
    });
    it("Pressing enter on keyboard automatically submits the form", async () => {
        // Mock successful 204 response
        (api.post as Mock).mockResolvedValue({ status: 204 });

        const wrapper = mount(AdminLoginView);
        wrapper.find("input#username").setValue("admin");
        wrapper.find("input#password").setValue("password");
        await wrapper.find("input#password").trigger("keypress", { key: "Enter" });

        expect(wrapper.text()).not.toContain("Username is required.");
        expect(wrapper.text()).not.toContain("Password is required.");

        // Verify API was called
        expect(api.post).toHaveBeenCalledWith("/admin/login", {
            username: "admin",
            password: "password",
        });

        expect(router.push).toHaveBeenCalled();
    });

    //Error path
    it("shows 'Invalid credentials' on error", async () => {
        // Mock failed login error response
        (api.post as Mock).mockResolvedValue({ status: 401 });

        const wrapper = mount(AdminLoginView);

        await wrapper.find("input#username").setValue("admin");
        await wrapper.find("input#password").setValue("failed-password");

        expect(wrapper.text()).not.toContain("Username is required.");
        expect(wrapper.text()).not.toContain("Password is required.");

        const button = wrapper.find("button");
        await button.trigger("click");

        expect(api.post).toHaveBeenCalledWith("/admin/login", {
            username: "admin",
            password: "failed-password",
        });
        expect(router.push).not.toHaveBeenCalled();
        expect(wrapper.text()).toContain("Invalid credentials.");
    });
});
