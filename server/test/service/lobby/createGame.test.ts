import { expect, test } from "vitest";
import { GameManager } from "../../../src/service/gameManager";
import { LobbyService } from "../../../src/service/lobby";
import { createMockBroadcaster } from "../../setup/mocks";

test("If a game is created it should exist in the Map of game", () => {
    const gameManager = new GameManager();
    const lobbyService = new LobbyService(createMockBroadcaster(), gameManager);

    const [code, hostId] = lobbyService.createGame();

    expect(gameManager.has(code)).toBeTruthy();
    expect(gameManager.get(code)?.hostId).toBe(hostId);
});
