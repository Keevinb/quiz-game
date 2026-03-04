import type { ClientGameState, GameMode, GameSettings } from "./model.js";

export interface ErrorResponse {
    error: string;
}

// /create
export interface CreateResponse {
    code: string;
    hostId: string;
}

// /join/:code
export interface JoinRequest {
    playerName: string;
}

export interface JoinResponse {
    playerId: string;
    clientState: ClientGameState;
}

// /rejoin-lobby/:code
export interface RejoinLobbyResponse {
    playerId: string;
    clientState: ClientGameState;
    isHost: boolean;
    isHostPlayer: boolean;
}

// /rejoin-game/:code
export interface RejoinGameResponse {
    playerId: string;
    clientState: ClientGameState;
    isHost: boolean;
    isHostPlayer: boolean;
    hasAnswered: boolean;
    answeredPlayers: string[];
}

// /state/:code
export interface StateResponse {
    state: ClientGameState;
    isHost: boolean;
}

// /settings/:code
export interface SettingsRequest {
    mode: GameMode;
    settings: GameSettings;
}

// submit-answer/:code
export interface SubmitRequest {
    answer: number;
}

// host-player
export interface HostPlayerRequest {
    name: string;
}
