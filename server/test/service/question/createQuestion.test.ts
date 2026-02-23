import { expect, test } from "vitest";
import { QuestionService } from "../../../src/service/question";
import { Difficulty } from "../../../../shared/question";

test("createQuestion successfully adds a new question to the database", async () => {
    const questionService = new QuestionService();
    await questionService.addQuestion("testquestion", 40, Difficulty.Easy);
    const questions = await questionService.getAllQuestions();
    expect(
        questions.some(
            (question) =>
                question.text === "testquestion" &&
                question.answer === 40 &&
                question.difficulty === Difficulty.Easy,
        ),
    ).toBeTruthy();
});

//TODO: Maybe change error to httperror?
test("createQuestion fails to add question because answer is not within range 0-100", async () => {
    const questionService = new QuestionService();
    try {
        await questionService.addQuestion("testquestion", 101, Difficulty.Easy);
        expect.fail("Expected error to be thrown");
    } catch (error) {
        expect(error).toBeInstanceOf(Error);
    }
});
