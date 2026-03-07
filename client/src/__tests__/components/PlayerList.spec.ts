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

        const currentPlayer = mockPlayers.find((p) => p.id === yourPlayerId.value);
        const playerElements = wrapper.findAll('[id="player"]');
        const myElement = playerElements.find((p) => p.text().includes(currentPlayer!.name));
        const innerElement = myElement?.find("p.font-extralight");

        expect(myElement?.exists()).toBeTruthy();
        expect(myElement?.text()).toContain("Fred");
        expect(myElement?.classes()).toContain("font-bold");
        expect(innerElement?.text()).toContain("(You)");
        expect(innerElement?.classes()).toContain("font-extralight");
    });
});
