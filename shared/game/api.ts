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

// /start/:code
export interface StartRequest {
    hostId: string;
}

// /state/:code
export interface StateRequest {
    playerId: string;
}

export interface StateResponse {
    state: ClientGameState;
}

// /settings/:code
export interface SettingsRequest {
    hostId: string;
    mode: GameMode;
    settings: GameSettings;
}
