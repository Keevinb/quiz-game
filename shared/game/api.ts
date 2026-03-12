import type { ClientGameState, GameMode, GameSettings } from "./model.js";

/**
 * Generic error payload returned from the server.
 */
export interface ErrorResponse {
    error: string;
}

/**
 * Response body for the `/create` endpoint.
 */
export interface CreateResponse {
    code: string;
    hostId: string;
}

/**
 * Request body for the `/join/:code` endpoint.
 */
export interface JoinRequest {
    playerName: string;
}

/**
 * Response body for the `/join/:code` endpoint.
 */
export interface JoinResponse {
    playerId: string;
    clientState: ClientGameState;
}

/**
 * Response body for the `/rejoin-lobby/:code` endpoint.
 */
export interface RejoinLobbyResponse {
    playerId: string;
    clientState: ClientGameState;
    isHost: boolean;
    isHostPlayer: boolean;
}

/**
 * Response body for the `/rejoin-game/:code` endpoint.
 */
export interface RejoinGameResponse {
    playerId: string;
    clientState: ClientGameState;
    isHost: boolean;
    isHostPlayer: boolean;
    hasAnswered: boolean;
    answeredPlayers: string[];
}

/**
 * Response body for the `/state/:code` endpoint.
 */
export interface StateResponse {
    state: ClientGameState;
    isHost: boolean;
}

/**
 * Request body for the `/settings/:code` endpoint.
 */
export interface SettingsRequest {
    mode: GameMode;
    settings: GameSettings;
}

/**
 * Request body for the `/submit-answer/:code` endpoint.
 */
export interface SubmitRequest {
    answer: number;
}

/**
 * Request body for the `/host-player` endpoint.
 */
export interface HostPlayerRequest {
    name: string;
}
