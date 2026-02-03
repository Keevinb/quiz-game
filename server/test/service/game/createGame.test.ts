import { expect, test } from "vitest";
import { GameService } from "../../../src/service/game";

test("If a game is created it should exist in the Map of game states", async () => {
    const gameService = new GameService();
    const code = gameService.createGame();
    const states = gameService.getStates();
    expect(states.has(code)).toBeTruthy();
});
