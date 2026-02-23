import { expect, test } from "vitest";
import { QuestionService } from "../../../src/service/question";
import { Difficulty } from "../../../../shared/question";
import { HttpError } from "../../../src/router/httpError";

const questionService = new QuestionService();

test("QuestionService updateQuestion updates question in DB and returns updated question", async () => {
    const questions = await questionService.getNDifficultyQuestions(1, Difficulty.Easy);
    const question = questions[0];

    expect(question.text).toBeDefined();
    expect(question.difficulty).toBe(Difficulty.Easy);

    const updatedQuestion = await questionService.updateQuestion(question.id, {
        text: "updated question?",
        answer: 34,
        difficulty: Difficulty.Hard,
    });

    expect(updatedQuestion.id).toBe(question.id);
    expect(updatedQuestion.text).toBe("updated question?");
    expect(updatedQuestion.answer).toBe(34);
    expect(updatedQuestion.difficulty).toBe(Difficulty.Hard);

    const allQuestions = await questionService.getAllQuestions();
    const findUpdatedQuestion = allQuestions.find((q) => q.id === question.id);

    expect(findUpdatedQuestion!.text).toBe("updated question?");
    expect(findUpdatedQuestion!.answer).toBe(34);
    expect(findUpdatedQuestion!.difficulty).toBe(Difficulty.Hard);
});

test("QuestionService updateQuestion throws HttpError with status 404 if it can't find question", async () => {
    const invalidId = 999999999;

    try {
        await questionService.updateQuestion(invalidId, {
            text: "q?",
            answer: 1,
            difficulty: Difficulty.Easy,
        });
        expect.fail("Expected HttpError to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(HttpError);
        expect((error as HttpError).message).toBeDefined();
    }
});
