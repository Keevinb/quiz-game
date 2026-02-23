import { expect, test } from "vitest";
import { QuestionService } from "../../../src/service/question";
import { Difficulty } from "../../../../shared/question";

const questionService = new QuestionService();

test("QuestionService getNDifficultyQuestions returns N random questions of correct difficulty from DB", async () => {
    const n = 3;

    const easyQuestions = await questionService.getNDifficultyQuestions(n, Difficulty.Easy);
    const mediumQuestions = await questionService.getNDifficultyQuestions(n, Difficulty.Medium);
    const hardQuestions = await questionService.getNDifficultyQuestions(n, Difficulty.Hard);

    expect(easyQuestions.length).toBe(n);
    expect(easyQuestions.some((q) => q.difficulty !== Difficulty.Easy)).toBeFalsy();

    expect(mediumQuestions.length).toBe(n);
    expect(mediumQuestions.some((q) => q.difficulty !== Difficulty.Medium)).toBeFalsy();

    expect(hardQuestions.length).toBe(n);
    expect(hardQuestions.some((q) => q.difficulty !== Difficulty.Hard)).toBeFalsy();
});
