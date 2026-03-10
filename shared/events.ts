import type { Player, GameSettings, GameMode, PlayerStatus } from "./game/model.js";

export interface ClientEvents {
    register: (code: string, playerId: string) => void;
}

export interface ServerEvents {
    "player-joined": (player: Player) => void;
    "player-left": (playerId: string) => void;
    "settings-updated": (mode: GameMode, settings: GameSettings) => void;
    "round-started": (questionText: string, endsAt: number, currentRoundIndex: number) => void;
    "round-ended": (
        currentQuestion: string,
        correctAnswer: number,
        scores: Record<string, number>,
        answers: Record<string, number>,
        players: Player[],
    ) => void;
    "game-finished": (players: Player[]) => void;
    "game-started": (questionText: string, endsAt: number, players: Player[]) => void;
    "player-answered": (playerId: string) => void;
    "new-host": (playerId: string) => void;
    "player-status": (playerId: string, status: PlayerStatus) => void;
}
