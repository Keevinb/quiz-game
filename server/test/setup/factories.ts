import {
    CODE_ALPHABET,
    CODE_LENGTH,
    DEFAULT_DURATION,
    DEFAULT_ROUNDS,
} from "../../../shared/constants";
import {
    GameMode,
    GamePhase,
    GameSettings,
    Player,
    PlayerStatus,
} from "../../../shared/game/model";
import { customAlphabet, nanoid } from "nanoid";
import { Game, Round } from "../../src/model/game";
import { Difficulty } from "../../src/model/question";

const codeid = customAlphabet(CODE_ALPHABET, CODE_LENGTH);

export function createPlayer(overrides: Partial<Player> = {}): Player {
    return {
        id: nanoid(),
        name: "TestPlayer",
        score: 0,
        status: PlayerStatus.Lobby,
        ...overrides,
    };
}

export function createSettings(overrides: Partial<GameSettings> = {}): GameSettings {
    return {
        roundCount: DEFAULT_ROUNDS,
        roundDurationSeconds: DEFAULT_DURATION,
        ...overrides,
    };
}

export function createRounds(count: number): Round[] {
    const rounds: Round[] = [];
    for (let i = 0; i < count; i++) {
        rounds.push({
            question: {
                id: i,
                text: `question ${i}?`,
                answer: i,
                difficulty: Difficulty.Easy,
            },
            answers: new Map(),
            scores: new Map(),
            endsAt: 0,
        });
    }
    return rounds;
}

export function createQuizGame(overrides: Partial<Game> = {}): Game {
    const settings = createSettings();
    return {
        code: codeid(),
        settings,
        players: new Map(),
        currentRoundIndex: 0,
        phase: GamePhase.Lobby,
        hostId: nanoid(),
        modeState: {
            mode: GameMode.Quiz,
            rounds: createRounds(settings.roundCount),
        },
        ...overrides,
    };
}

export function createGameWithEmptyRounds(overrides: Partial<Game> = {}): Game {
    const settings = createSettings();
    return {
        code: codeid(),
        settings,
        players: new Map(),
        currentRoundIndex: 0,
        phase: GamePhase.Lobby,
        hostId: nanoid(),
        modeState: {
            mode: GameMode.Quiz,
            rounds: [],
        },
        ...overrides,
    };
}
