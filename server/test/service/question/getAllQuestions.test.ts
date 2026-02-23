import { expect, test } from "vitest";
import { QuestionService } from "../../../src/service/question";

const questionService = new QuestionService();

test("QuestionService getAllQuestions returns all questions stored in DB", async () => {
    const questions = await questionService.getAllQuestions();

    expect(questions.length).toBe(50);
});
