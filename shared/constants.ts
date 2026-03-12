/** Minimum number of rounds allowed in a game. */
export const MIN_ROUNDS = 6;
/** Maximum number of rounds allowed in a game. */
export const MAX_ROUNDS = 30;
/** Minimum round duration in seconds. */
export const MIN_DURATION_SEC = 15;
/** Maximum round duration in seconds. */
export const MAX_DURATION_SEC = 120;
/** Maximum number of players allowed in a lobby. */
export const MAX_PLAYERS = 100;

/** Default number of rounds used when creating a game. */
export const DEFAULT_ROUNDS = 15;
/** Default round duration in seconds used when creating a game. */
export const DEFAULT_DURATION = 60;

/** Length of the generated game code. */
export const CODE_LENGTH = 4;
/** Character alphabet used when generating game codes. */
export const CODE_ALPHABET = "23456789";

/**
 * Fallback answer used when a player does not submit an answer in time.
 *
 * @remarks
 * This is used for scoring late or missing answers.
 */
export const DEFAULT_ANSWER = 50;
