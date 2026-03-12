import "@/__tests__/mockSocket"; // replaces socket.io-client
import "@/services/socket"; // registers the events/callbacks on the mock
import { mockSocket } from "@/__tests__/mockSocket";
import { describe, it, expect, beforeEach, vi } from "vitest";
import {
    answeredPlayers,
    connected,
    gameState,
    isHost,
    isHostPlayer,
    yourPlayerId,
} from "@/stores/state";
import { GameMode, GamePhase, PlayerStatus, type Player } from "@shared/game/model";
import { DEFAULT_DURATION, DEFAULT_ROUNDS } from "@shared/constants";
import type { QuizFinished, QuizPlaying, QuizResults } from "@shared/game/quiz";
import router from "@/router";
import { joinRoom } from "@/services/socket";

// only to silence error console.log from reconnectGame()
vi.mock("@/services/api", () => ({
    api: {
        post: vi.fn().mockRejectedValue({ status: 404 }),
        get: vi.fn().mockRejectedValue({ status: 404 }),
    },
}));

describe("socket events", () => {
    beforeEach(() => {
        // reset state before each test
        vi.restoreAllMocks();
        vi.spyOn(router, "push");

        gameState.value = {
            mode: GameMode.Quiz,
            phase: GamePhase.Lobby,
            code: "2222",
            players: [],
            currentRoundIndex: 0,
            settings: {
                roundCount: DEFAULT_ROUNDS,
                roundDurationSeconds: DEFAULT_DURATION,
            },
        };
    });

    it("adds player on player-joined", () => {
        const player = {
            id: "playerId1",
            name: "Jesper",
            score: 0,
            status: PlayerStatus.Lobby,
        };

        mockSocket.simulateEvent("player-joined", player);

        expect(gameState.value.players).toHaveLength(1);
        expect(gameState.value.players[0]!.name).toBe("Jesper");
    });

    it("removes player on player-left", () => {
        gameState.value.players = [
            { id: "playerId1", name: "Carl", score: 0, status: PlayerStatus.Lobby },
        ];

        mockSocket.simulateEvent("player-left", "playerId1");

        expect(gameState.value.players).toHaveLength(0);
    });

    it("updates settings on settings-updated", () => {
        mockSocket.simulateEvent("settings-updated", GameMode.Quiz, {
            roundCount: 9,
            roundDurationSeconds: 30,
        });

        expect(gameState.value.mode).toBe(GameMode.Quiz);
        expect(gameState.value.settings).toStrictEqual({
            roundCount: 9,
            roundDurationSeconds: 30,
        });
    });

    it("transitions to QuizPlaying state and pushes to /game/:code on game-started", () => {
        const endsAt = Date.now() + DEFAULT_DURATION * 1000;

        mockSocket.simulateEvent("game-started", "stupid question?", endsAt, [
            { id: "playerId1", name: "Fred", score: 0, status: PlayerStatus.Playing },
        ]);

        const state = gameState.value as QuizPlaying;
        expect(state.phase).toBe(GamePhase.Playing);
        expect(state.currentQuestion).toBe("stupid question?");
        expect(state.endsAt).toBe(endsAt);
        expect(state.players.some((p) => p.status === PlayerStatus.Playing)).toBeTruthy();

        expect(router.push).toHaveBeenCalledExactlyOnceWith("/game/2222");
    });

    it("transitions to QuizPlaying state on round-started", () => {
        const endsAt = Date.now() + DEFAULT_DURATION * 1000;

        mockSocket.simulateEvent("round-started", "stupid question?", endsAt, 1);

        const state = gameState.value as QuizPlaying;
        expect(state.phase).toBe(GamePhase.Playing);
        expect(state.currentQuestion).toBe("stupid question?");
        expect(state.endsAt).toBe(endsAt);
        expect(state.currentRoundIndex).toBe(1);
    });

    it("transitions to QuizResults state on round-ended", () => {
        mockSocket.simulateEvent(
            "round-ended",
            "stupid question?",
            10,
            { playerId1: 10 },
            { playerId1: 0 },
            [{ id: "playerId1", name: "Kevin", score: 10, status: PlayerStatus.Playing }],
        );

        const state = gameState.value as QuizResults;
        expect(state.phase).toBe(GamePhase.RoundResult);
        expect(state.roundScores).toStrictEqual({ playerId1: 10 });
        expect(state.roundAnswers).toStrictEqual({ playerId1: 0 });
        expect(state.players.find((p) => p.id === "playerId1")?.score).toBe(10);
    });

    it("transitions to QuizFinished on game-finished", () => {
        mockSocket.simulateEvent("game-finished", [
            { id: "playerId1", name: "Fred", score: 10, status: PlayerStatus.Playing },
        ]);

        const state = gameState.value as QuizFinished;
        expect(state.phase).toBe(GamePhase.Finished);
        expect(state.players).toStrictEqual([
            { id: "playerId1", name: "Fred", score: 10, status: PlayerStatus.Playing },
        ]);
    });

    it("connects and registers on joinRoom", async () => {
        await joinRoom("2222", "playerId1");

        expect(mockSocket.connect).toHaveBeenCalledOnce();
        expect(mockSocket.emit).toHaveBeenCalledExactlyOnceWith("register", "2222", "playerId1");
        expect(connected.value).toBe(true);
    });

    it("adds playerId to answeredValues on player-answered", () => {
        mockSocket.simulateEvent("player-answered", "playerId1");

        expect(answeredPlayers.value.has("playerId1")).toBe(true);
    });

    it("player becomes new host if playerId = yourPlayerId", () => {
        isHost.value = false;
        isHostPlayer.value = false;
        yourPlayerId.value = "playerId1";
        mockSocket.simulateEvent("new-host", "playerId1");

        expect(isHost.value).toBe(true);
        expect(isHostPlayer.value).toBe(true);
    });

    it("changes player status on player-status", () => {
        const player: Player = {
            id: "playerId1",
            name: "KevinB",
            score: 0,
            status: PlayerStatus.Playing,
        };
        const sameStatusPlayer: Player = {
            id: "playerId2",
            name: "Kevin",
            score: 0,
            status: PlayerStatus.Playing,
        };

        gameState.value.players = [player, sameStatusPlayer];

        mockSocket.simulateEvent("player-status", "playerId1", PlayerStatus.Lobby);

        expect(gameState.value.players.find((p) => p.id === player.id)!.status).toBe(
            PlayerStatus.Lobby,
        );
        expect(gameState.value.players.find((p) => p.id === sameStatusPlayer.id)!.status).toBe(
            PlayerStatus.Playing,
        );
    });
});
