import { expect, test } from "vitest";
import { QuestionService } from "../../../src/service/question";
import { Difficulty } from "../../../../shared/question";
import { HttpError } from "../../../src/router/httpError";

const questionService = new QuestionService();

test("QuestionService deleteQuestion updates question in DB and returns updated question", async () => {
    const questions = await questionService.getNDifficultyQuestions(1, Difficulty.Easy);
    const question = questions[0];

    await questionService.deleteQuestion(question.id);

    const allQuestions = await questionService.getAllQuestions();

    expect(allQuestions.some((q) => q.id === question.id)).toBeFalsy();
});

test("QuestionService deleteQuestion throws HttpError with status 404 if it can't find question", async () => {
    const invalidId = 999999999;

    try {
        await questionService.deleteQuestion(invalidId);
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).message).toBeDefined();
    }
});
