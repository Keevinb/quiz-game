import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import QrcodeVue from "qrcode.vue";
import QRCode from "@/components/QRCode.vue";

describe("QrCodeComponent.vue", () => {
    const testValue = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

    it("renders the qrcode library component with correct props", () => {
        const wrapper = mount(QRCode, {
            props: { value: testValue },
        });

        const qrcode = wrapper.findComponent(QrcodeVue);
        
        expect(qrcode.exists()).toBe(true);
        expect(qrcode.props("value")).toBe(testValue);
    });

    it("emits a 'click' event when the wrapper is clicked", async () => {
        const wrapper = mount(QRCode, {
            props: { value: testValue },
        });

        await wrapper.find("div").trigger("click");

        expect(wrapper.emitted()).toHaveProperty("click");
    });
});