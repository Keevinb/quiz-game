import { expect, test } from "vitest";
import { GameService } from "../../../src/service/game";
import { Broadcaster } from "../../../src/realtime/broadcaster";

const mockBroadcaster: Broadcaster = {
    joinRoom: () => {},
    leaveRoom: () => {},
    cleanUpRoom: () => {},
    sendToRoom: () => {},
    getPlayerId: () => undefined,
};

test("If a game is created it should exist in the Map of game states", async () => {
    const gameService = new GameService(mockBroadcaster);
    const [code, hostId] = gameService.createGame();
    const states = gameService.getStates();
    expect(states.has(code)).toBeTruthy();
    expect(states.get(code)?.hostId == hostId).toBeTruthy();
});
