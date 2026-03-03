import { vi } from "vitest";
import type { ServerEvents, ClientEvents } from "@shared/events";

// stores registered event callbacks
const listeners = new Map<string, ((...args: unknown[]) => void)[]>();

export const mockSocket = {
    // record event listeners called by socket.ts on import
    on<E extends keyof ServerEvents>(event: E, callback: ServerEvents[E]) {
        if (!listeners.has(event)) listeners.set(event, []);
        listeners.get(event)!.push(callback as (...args: unknown[]) => void);
    },

    // track calls to emit
    emit: vi.fn(),

    // simulate connection by triggering socket.on("connect") instantly
    connect: vi.fn(() => {
        listeners.get("connect")?.forEach((callback) => callback());
    }),

    // simulates receiving an event from the server
    simulateEvent<E extends keyof ServerEvents>(event: E, ...args: Parameters<ServerEvents[E]>) {
        listeners.get(event)!.forEach((callback) => callback(...args));
    },
};

// replace socket.io-client so socket.ts uses mock in tests
vi.mock("socket.io-client", () => ({ io: () => mockSocket }));
