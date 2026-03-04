import { DEFAULT_ANSWER } from "@shared/constants.js";
import { GamePhase, PlayerStatus } from "@shared/game/model.js";
import type { Game, Round } from "@src/model/game.js";
import { type Question } from "@shared/question.js";
import type { Broadcaster } from "@src/broadcast/broadcaster.js";
import { HttpError } from "@src/router/httpError.js";
import type { GameModeStrategy } from "./gameModeStrategy.js";
import type { IQuestionService } from "@src/service/questionInterface.js";

export class QuizGameMode implements GameModeStrategy {
    constructor(
        private broadcaster: Broadcaster,
        private questionService: IQuestionService,
    ) {}

    async initialize(game: Game): Promise<void> {
        if (game.players.size < 1) throw new HttpError("Can't start game without players", 400);

        game.currentRoundIndex = 0;

        game.players.forEach((p) => {
            // kick out people who potentially AFK:d on game finished screen
            if (p.status === PlayerStatus.Playing) {
                this.broadcaster.leaveRoom(game.code, p.name);
                game.players.delete(p.id);
            } else if (p.status === PlayerStatus.Lobby) {
                p.status = PlayerStatus.Playing;
                p.score = 0;
            }
        });

        const questions: Question[] = await this.questionService.getNQuestions(
            game.settings.roundCount,
        );

        const rounds: Round[] = [];
        for (let i = 0; i < game.settings.roundCount; i++) {
            rounds.push({
                question: questions[i]!,
                answers: new Map(),
                scores: new Map(),
                endsAt: 0,
            });
        }
        game.modeState.rounds = rounds;
    }

    startGame(game: Game): void {
        if (game.phase !== GamePhase.Lobby) {
            throw new HttpError("Game can only be started from lobby", 400);
        }
        if (!this.hasActivePlayers(game)) {
            throw new HttpError("No players in game", 400);
        }

        game.phase = GamePhase.Playing;

        const endsAt = Date.now() + game.settings.roundDurationSeconds * 1000;
        game.modeState.rounds[game.currentRoundIndex]!.endsAt = endsAt;

        game.roundTimer = setTimeout(
            () => {
                this.endRound(game);
            },
            (game.settings.roundDurationSeconds + 1) * 1000, // 1 second extra to make up for latency
        );

        this.broadcaster.sendToRoom(
            game.code,
            "game-started",
            game.modeState.rounds[game.currentRoundIndex]!.question.text,
            endsAt,
            Array.from(game.players.values()),
        );
    }

    startRound(game: Game): void {
        if (game.phase !== GamePhase.RoundResult) {
            throw new HttpError("Can't start next round", 400);
        }
        if (!this.hasActivePlayers(game)) {
            throw new HttpError("No players in game", 400);
        }

        if (this.isFinished(game)) {
            this.endGame(game);
            return;
        }

        game.phase = GamePhase.Playing;
        game.currentRoundIndex++;

        const endsAt = Date.now() + game.settings.roundDurationSeconds * 1000;
        game.modeState.rounds[game.currentRoundIndex]!.endsAt = endsAt;

        game.roundTimer = setTimeout(
            () => {
                this.endRound(game);
            },
            (game.settings.roundDurationSeconds + 1) * 1000, // 1 second extra to make up for latency
        );

        this.broadcaster.sendToRoom(
            game.code,
            "round-started",
            game.modeState.rounds[game.currentRoundIndex]!.question.text,
            endsAt,
            game.currentRoundIndex,
        );
    }

    submitAnswer(game: Game, playerId: string, answer: number): void {
        const player = game.players.get(playerId)!;
        if (player.status !== PlayerStatus.Playing) {
            throw new HttpError("You have to be in the game to answer", 403);
        }

        if (game.phase !== GamePhase.Playing) {
            throw new HttpError("Can only submit answer during round", 409);
        }
        if (answer < 0 || answer > 100) throw new HttpError("Invalid answer", 400);

        const round = game.modeState.rounds[game.currentRoundIndex]!;

        if (round.answers.has(playerId)) throw new HttpError("Can only answer once per round", 409);

        const correctAnswer = round.question.answer;
        const score = correctAnswer === answer ? -10 : Math.abs(correctAnswer - answer);

        round.answers.set(playerId, answer);
        round.scores.set(playerId, score);
        player.score += score;

        this.broadcaster.sendToRoom(game.code, "player-answered", player.id);

        if (this.allAnswered(game)) {
            this.endRound(game);
        }
    }

    endRound(game: Game): void {
        if (game.phase !== GamePhase.Playing) return;
        if (game.roundTimer) {
            clearTimeout(game.roundTimer);
            game.roundTimer = undefined;
        }
        game.phase = GamePhase.RoundResult;

        this.setDefaultAnswers(game);

        const round = game.modeState.rounds[game.currentRoundIndex]!;

        this.broadcaster.sendToRoom(
            game.code,
            "round-ended",
            round.question.text,
            round.question.answer,
            Object.fromEntries(round.scores),
            Object.fromEntries(round.answers),
            Array.from(game.players.values()),
        );
    }

    playAgain(game: Game, playerId: string): void {
        const player = game.players.get(playerId)!;

        player.status = PlayerStatus.Lobby;
        player.score = 0;
    }

    private isFinished(game: Game): boolean {
        return game.currentRoundIndex + 1 >= game.modeState.rounds.length;
    }

    private endGame(game: Game): void {
        game.phase = GamePhase.Finished;

        const finalScores: Record<string, number> = Object.fromEntries(
            [...game.players.values()]
                .filter((p) => p.status === PlayerStatus.Playing)
                .map((p) => [p.id, p.score]),
        );

        this.broadcaster.sendToRoom(game.code, "game-finished", finalScores);
    }

    private allAnswered(game: Game): boolean {
        const playingCount = [...game.players.values()].filter(
            (p) => p.status === PlayerStatus.Playing,
        ).length;

        const round = game.modeState.rounds[game.currentRoundIndex]!;

        return round.answers.size >= playingCount;
    }

    private setDefaultAnswers(game: Game): void {
        const round = game.modeState.rounds[game.currentRoundIndex]!;
        const correctAnswer = round.question.answer;

        for (const [playerId, player] of game.players) {
            if (player.status !== PlayerStatus.Playing) continue;
            if (round.answers.has(playerId)) continue;

            const score =
                correctAnswer === DEFAULT_ANSWER ? -10 : Math.abs(correctAnswer - DEFAULT_ANSWER);

            round.answers.set(playerId, DEFAULT_ANSWER);
            round.scores.set(playerId, score);
            player.score += score;
        }
    }

    private hasActivePlayers(game: Game): boolean {
        return [...game.players.values()].some((p) => p.status === PlayerStatus.Playing);
    }
}
