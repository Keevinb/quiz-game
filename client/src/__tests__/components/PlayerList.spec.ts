import PlayerList from "@/components/lobby/PlayerList.vue";
import { yourPlayerId } from "@/stores/state";
import { PlayerStatus, type Player } from "@shared/game/model";
import { mount } from "@vue/test-utils";
import { describe, it, expect, vi } from "vitest";

//Mock the store import
vi.mock("@/stores/state", () => ({
    yourPlayerId: {
        value: "11",
        __v_isRef: true, //needed to successfully mock ref
    },
}));

describe("PlayerList.vue", () => {
    const mockPlayers: Player[] = [
        { id: "11", name: "Fred", score: 0, status: PlayerStatus.Lobby },
        { id: "22", name: "Kevin", score: 0, status: PlayerStatus.Lobby },
        { id: "33", name: "Carl", score: 0, status: PlayerStatus.Lobby },
    ];

    it("renders the list and all players are visible", async () => {
        const wrapper = mount(PlayerList, {
            props: {
                players: mockPlayers,
            },
        });

        // Check if names are rendered
        expect(wrapper.text()).toContain("Fred");
        expect(wrapper.text()).toContain("Kevin");
        expect(wrapper.text()).toContain("Carl");
    });

    it("highlights the current player", () => {
        const wrapper = mount(PlayerList, {
            props: {
                players: mockPlayers,
            },
        });

        const myPlayer = mockPlayers.find((p) => p.id === yourPlayerId.value)!;
        const mySpan = wrapper.findAll("span").find((s) => s.text() === myPlayer.name);

        expect(mySpan?.exists()).toBeTruthy();
        expect(mySpan?.classes()).toContain("font-bold");
        expect(mySpan?.classes()).toContain("text-gray-100");
    });

    it("doesn't highlight other players", () => {
        const wrapper = mount(PlayerList, {
            props: {
                players: mockPlayers,
            },
        });

        const otherPlayerSpan = wrapper.findAll("span").find((s) => s.text() === "Kevin");

        expect(otherPlayerSpan?.exists()).toBeTruthy();
        expect(otherPlayerSpan?.classes()).not.toContain("font-bold");
        expect(otherPlayerSpan?.classes()).toContain("text-gray-200");
    });

    it("greys out players with status Playing", () => {
        const players: Player[] = [
            { id: "11", name: "Fred", score: 0, status: PlayerStatus.Lobby },
            { id: "22", name: "Kevin", score: 0, status: PlayerStatus.Playing },
        ];

        const wrapper = mount(PlayerList, {
            props: { players: players },
        });

        const playingSpan = wrapper.findAll("span").find((s) => s.text() === "Kevin");

        expect(playingSpan?.classes()).toContain("text-gray-400");
        expect(playingSpan?.classes()).not.toContain("font-bold");
    });
});
