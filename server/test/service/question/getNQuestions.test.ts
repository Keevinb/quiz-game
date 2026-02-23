import { expect, test } from "vitest";
import { QuestionService } from "../../../src/service/question";

const questionService = new QuestionService();

test("QuestionService getNQuestions returns N random questions from DB", async () => {
    const n = 20;

    const questions1 = await questionService.getNQuestions(n);
    const questions2 = await questionService.getNQuestions(n);

    expect(questions1.length).toBe(n);
    expect(questions2.length).toBe(n);
    expect(questions1).not.toEqual(questions2);
});
