export enum Difficulty {
    Easy = "easy",
    Medium = "medium",
    Hard = "hard",
}

export interface Question {
    id: number;
    text: string;
    answer: number;
    difficulty: Difficulty;
}
