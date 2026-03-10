import { expect, test } from "vitest";
import { GameManager } from "@src/service/gameManager.js";
import { LobbyService } from "@src/service/lobby.js";
import { createMockBroadcaster } from "@test/setup/mocks.js";

test("If a game is created it should exist in the Map of game", () => {
    const broadcaster = createMockBroadcaster();
    const gameManager = new GameManager(broadcaster);
    const lobbyService = new LobbyService(broadcaster, gameManager);

    const [code, hostId] = lobbyService.createGame();

    expect(gameManager.has(code)).toBeTruthy();
    expect(gameManager.get(code)?.hostId).toBe(hostId);
});
