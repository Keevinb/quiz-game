import { expect, test } from "vitest";
import { GameService } from "../../../src/service/game";
import { Broadcaster } from "../../../src/realtime/broadcaster";
import { GameManager } from "../../../src/service/gameManager";

const mockBroadcaster: Broadcaster = {
    joinRoom: () => {},
    leaveRoom: () => {},
    cleanUpRoom: () => {},
    sendToRoom: () => {},
    getPlayerId: () => undefined,
};

test("If a game is created it should exist in the Map of game states", async () => {
    const gameManager = new GameManager();
    const gameService = new GameService(mockBroadcaster, gameManager);
    const [code, hostId] = gameService.createGame();
    expect(gameManager.has(code)).toBeTruthy();
    expect(gameManager.get(code)?.hostId == hostId).toBeTruthy();
});
