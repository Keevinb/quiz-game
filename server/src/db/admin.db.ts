import { Model, type InferAttributes, type InferCreationAttributes, DataTypes } from "sequelize";
import { sequelize } from "./conn.js";

/**
 * Sequelize model for admin users.
 */
export class AdminModel extends Model<
    InferAttributes<AdminModel>,
    InferCreationAttributes<AdminModel>
> {
    declare username: string;
    declare password: string;
}

AdminModel.init(
    {
        username: {
            type: DataTypes.STRING,
            allowNull: false,
            primaryKey: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize,
    },
);
