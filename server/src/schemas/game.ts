import { MAX_DURATION_SEC, MAX_ROUNDS, MIN_DURATION_SEC, MIN_ROUNDS } from "@shared/constants.js";
import { GameMode } from "@shared/game/model.js";
import { z } from "zod";

export const JoinRequestSchema = z.object({
    playerName: z.string().trim().min(1).max(10),
});

export const SettingsRequestSchema = z.object({
    mode: z.enum(GameMode),
    settings: z.object({
        roundCount: z.int().min(MIN_ROUNDS).max(MAX_ROUNDS),
        roundDurationSeconds: z.int().min(MIN_DURATION_SEC).max(MAX_DURATION_SEC),
    }),
});

export const SubmitRequestSchema = z.object({
    answer: z.int().min(0).max(100),
});

export const HostPlayerRequestSchema = z.object({
    name: z.string().trim().min(1).max(10),
});
