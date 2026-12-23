import { Model, DataTypes } from "sequelize";
import sequelize from "../db/config.js";

export class Mensaje extends Model {

}

Mensaje.init(
    {
        id_mensaje: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        remitente_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'id_remitente'
        },
        destinatario_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'id_destinatario'
        },
        contenido: {
            type: DataTypes.TEXT,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Mensaje',
        tableName: 'mensaje',
        createdAt: true,
        deletedAt: true,
        updatedAt: false,
    }
);