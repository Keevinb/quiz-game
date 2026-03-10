import { describe, it, expect, vi, beforeEach } from "vitest";
import { useIsMobile } from "@/composables/isMobile";
import { mount } from "@vue/test-utils";
import { defineComponent, nextTick } from "vue";

describe("useIsMobile", () => {
    // Helper to change window width in JSDOM
    function setWindowWidth(width: number) {
        Object.defineProperty(window, 'innerWidth', {
            writable: true,
            configurable: true,
            value: width,
        });
    }

    beforeEach(() => {
        setWindowWidth(1024); // Start at desktop size
    });

    it("should initialize with correct value", () => {
        setWindowWidth(500);
        // We use a dummy component because onMounted/onUnmounted 
        // need a component context to run.
        const TestComponent = defineComponent({
            setup() {
                const isMobile = useIsMobile(640);
                return { isMobile };
            },
            template: "<div></div>"
        });

        const wrapper = mount(TestComponent);
        expect(wrapper.vm.isMobile).toBe(true);
    });

    it("should update when window is resized", async () => {
        const TestComponent = defineComponent({
            setup() {
                const isMobile = useIsMobile(640);
                return { isMobile };
            },
            template: "<div></div>"
        });

        const wrapper = mount(TestComponent);
        expect(wrapper.vm.isMobile).toBe(false); // Initially 1024

        //Resize to mobile
        setWindowWidth(500);
        window.dispatchEvent(new Event("resize"));
        
        await nextTick();
        expect(wrapper.vm.isMobile).toBe(true);

        //Resize back to desktop
        setWindowWidth(1000);
        window.dispatchEvent(new Event("resize"));
        
        await nextTick();
        expect(wrapper.vm.isMobile).toBe(false);
    });

    it("should cleanup event listener on unmount", () => {
        const removeSpy = vi.spyOn(window, "removeEventListener");
        
        const TestComponent = defineComponent({
            setup() {
                const isMobile = useIsMobile();
                return { isMobile };
            },
            template: "<div></div>"
        });

        const wrapper = mount(TestComponent);
        wrapper.unmount();

        expect(removeSpy).toHaveBeenCalledWith("resize", expect.any(Function));
    });
});