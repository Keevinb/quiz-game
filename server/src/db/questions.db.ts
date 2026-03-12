import {
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
    DataTypes,
} from "sequelize";
import { sequelize } from "./conn.js";
import { Difficulty, type Question } from "@shared/question.js";

/**
 * Sequelize model for quiz questions.
 */
export class QuestionModel
    extends Model<InferAttributes<QuestionModel>, InferCreationAttributes<QuestionModel>>
    implements Question
{
    declare id: CreationOptional<number>;
    declare text: string;
    declare answer: number;
    declare difficulty: Difficulty;
}

QuestionModel.init(
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true,
        },
        text: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        answer: {
            type: DataTypes.INTEGER,
            validate: {
                min: 0,
                max: 100,
            },
            allowNull: false,
        },
        difficulty: {
            type: DataTypes.ENUM(...Object.values(Difficulty)),
            allowNull: false,
        },
    },
    {
        sequelize,
    },
);
