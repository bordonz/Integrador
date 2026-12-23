import { Model, DataTypes } from "sequelize";
import sequelize from "../db/config.js";

export class Copyright extends Model {
    static async crearCopyright(atributo) {
        return await Copyright.create(atributo);
    }
}

Copyright.init(
    {
        id_copyright: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        id_imagen: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            references: {
                model: "imagen",
                key: "id_imagen",
            },
        },
        descripcion: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
    },
    {
        sequelize,
        modelName: 'Copyright',
        tableName: 'copyright',
        createdAt: true,
        updatedAt: false,
    },
);