import { Model, DataTypes } from "sequelize";
import sequelize from "../db/config.js";

export class Notificaciones extends Model {

}

Notificaciones.init(
    {
        id_notificacion: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        id_usuario: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        id_actor: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        tipo: {
            type: DataTypes.ENUM('comentario', 'valoracion', 'interes', 'seguimiento'),
            allowNull: false
        },
        id_imagen: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        leido: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Notificaciones',
        tableName: 'notificaciones',
        timestamps: true
    }
)