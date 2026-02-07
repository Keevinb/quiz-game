import { expect, test } from "vitest";
import { GameService } from "../../../src/service/game";
import { Broadcaster } from "../../../src/realtime/broadcaster";
import { GameManager } from "../../../src/service/gameManager";
import { LobbyService } from "../../../src/service/lobby";

const mockBroadcaster: Broadcaster = {
    joinRoom: () => {},
    leaveRoom: () => {},
    cleanUpRoom: () => {},
    sendToRoom: () => {},
    getPlayerId: () => undefined,
};

test("If a game is created it should exist in the Map of game states", async () => {
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(mockBroadcaster, gameManager);
    const [code, hostId] = lobbyService.createGame();
    expect(gameManager.has(code)).toBeTruthy();
    expect(gameManager.get(code)?.hostId == hostId).toBeTruthy();
});
