import { DEFAULT_ROUNDS, DEFAULT_DURATION } from "@shared/constants";
import { GameMode, GamePhase, type ClientGameState } from "@shared/game/model";
import { computed, ref } from "vue";

/**
 * Default client game state used before a lobby is joined or created.
 */
export const DEFAULT_GAME_STATE: ClientGameState = {
    mode: GameMode.Quiz,
    phase: GamePhase.Lobby,
    code: "",
    players: [],
    currentRoundIndex: 0,
    settings: {
        roundCount: DEFAULT_ROUNDS,
        roundDurationSeconds: DEFAULT_DURATION,
    },
};

/** Whether the client is currently connected to the game socket. */
export const connected = ref(false);
/** Whether the current user is the host of the game. */
export const isHost = ref(false);
/** Whether the current user is participating as a player (not presenter-only). */
export const isPlayer = computed(() => {
    return !isHost.value;
});
/** True when the host is also participating as a player. */
export const isHostPlayer = ref(false);
/** Player id associated with the current session. */
export const yourPlayerId = ref("");

/** Reactive reference to the current game state from the server. */
export const gameState = ref<ClientGameState>(DEFAULT_GAME_STATE);

/** Whether the current user has answered the active round. */
export const hasAnswered = ref(false); // TODO: we can remove this, currently using computed hasAnswered from answeredPlayers
/** Set of player ids that have submitted an answer for the current round. */
export const answeredPlayers = ref<Set<string>>(new Set());

/**
 * Resets all client-side game state to its initial values.
 */
export function setDefaultState() {
    connected.value = false;
    isHost.value = false;
    isHostPlayer.value = false;
    yourPlayerId.value = "";
    gameState.value = DEFAULT_GAME_STATE;
    hasAnswered.value = false;
    answeredPlayers.value = new Set();
}
