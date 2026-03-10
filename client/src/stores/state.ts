import { DEFAULT_ROUNDS, DEFAULT_DURATION } from "@shared/constants";
import { GameMode, GamePhase, type ClientGameState } from "@shared/game/model";
import { computed, ref } from "vue";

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

export const connected = ref(false);
export const isHost = ref(false);
export const isPlayer = computed(() => {
    return !isHost.value;
});
export const isHostPlayer = ref(false);
export const yourPlayerId = ref("");

export const gameState = ref<ClientGameState>(DEFAULT_GAME_STATE);

export const hasAnswered = ref(false); // TODO: we can remove this, currently using computed hasAnswered from answeredPlayers
export const answeredPlayers = ref<Set<string>>(new Set());

export function setDefaultState() {
    connected.value = false;
    isHost.value = false;
    isHostPlayer.value = false;
    yourPlayerId.value = "";
    gameState.value = DEFAULT_GAME_STATE;
    hasAnswered.value = false;
    answeredPlayers.value = new Set();
}
