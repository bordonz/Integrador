import { Op, where } from "sequelize";
import { Usuario } from "../model/Usuario.js";
import { Mensaje } from "../model/Mensaje.js";
import { crearNotificacion } from "./notificaciones.js";

export async function MostrarMensajeria(req, res) {
    try {
        const idAutor = Number(req.params.id_usuario);
        const autor = req.params.autor;
        const idUsuario = Number(req.session.usuario.id);
        const idImagen = req.query.id_imagen

        if (!idUsuario) {
            return res.status(401).send('Sesión no iniciada');
        }

        const mensajes = await Mensaje.findAll({
            where: {
                [Op.or]: [
                    { remitente_id: idUsuario, destinatario_id: idAutor },
                    { remitente_id: idAutor, destinatario_id: idUsuario}
                ]
            },
            order: [['createdAt', 'ASC']]
        });

        if (mensajes.length === 0 && idUsuario !== idAutor) {
            const mensajeInicial = await Mensaje.create({
                remitente_id: idUsuario,
                destinatario_id: idAutor,
                contenido: "Me interesa"
            });
            mensajes.push(mensajeInicial);

            await crearNotificacion({
                id_usuario: idAutor,
                id_actor: idUsuario,
                tipo: 'interes',
                id_imagen: idImagen
            })
        }

        const usuario = await Usuario.findByPk(idUsuario, {
            attributes: ['id_usuario', 'firstName', 'lastName']
        });

        let idOtroUsuario = idAutor;

        if (idUsuario === idAutor && mensajes.length > 0) {
            const primerMsg = mensajes[0];
            idOtroUsuario =
                Number(primerMsg.remitente_id) === idUsuario
                    ? Number(primerMsg.destinatario_id)
                    : Number(primerMsg.remitente_id);
        }

        const otroUsuario = await Usuario.findByPk(idOtroUsuario, {
            attributes: ['id_usuario', 'firstName', 'lastName']
        });

        const nombreInterlocutor = otroUsuario
            ? `${otroUsuario.firstName} ${otroUsuario.lastName}`.trim()
            : (autor || 'Usuario');

        res.render('mensajeria/chat', { idAutor, autor, idUsuario, idOtroUsuario, nombreInterlocutor, usuario, mensajes})
    } catch (error) {
        console.error(error)
        res.status(500).send('Error al cargar el chat');
    }
}

export async function Enviar(req, res) {
    try {
        const idUsuario = Number(req.session?.usuario?.id);
        const destinatarioId = Number(req.body.destinatario_id);
        const contenido = req.body.contenido?.trim();

        if (!idUsuario) {
            return res.status(401).json({ error: 'Sesión no iniciada' });
        }

        if (!destinatarioId || !contenido || idUsuario === destinatarioId) {
            return res.status(400).json({ error: 'Datos incompletos' });
        }

        const nuevoMensaje = await Mensaje.create({
            remitente_id: idUsuario,
            destinatario_id: destinatarioId,
            contenido
        });

        return res.status(201).json({ mensaje: nuevoMensaje });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al guardar el mensaje' });
    }
}

export async function chatsIndice(req, res) {
    try {
        const usuario = Number(req.session.usuario.id)
    
        const mensajes = await Mensaje.findAll({
            where: {
                [Op.or]: [
                    {remitente_id: usuario},
                    {destinatario_id: usuario}
                ]
            },
            order: [['createdAt', 'DESC']]
        })
        
        const vistos = {}
        const chats = []
        
        for(const msg of mensajes) {
            const otroId = Number(msg.remitente_id) === usuario
                ? Number(msg.destinatario_id)
                : Number(msg.remitente_id)

            if(!vistos[otroId]) {
                vistos[otroId] = true
                const otroUsuario = await Usuario.findByPk(otroId, {
                    attributes: ['id_usuario', 'firstName', 'lastName']
                })
                
                chats.push({
                    id_usuario: otroId,
                    nombre: otroUsuario ? `${otroUsuario.firstName} ${otroUsuario.lastName}`
                        : 'Usuario',
                    ultimo_mensaje: msg.contenido
                })
            }

        }

        res.render('mensajeria/chatIndice', { chats})
        
    } catch (error) {
        console.error(error)
        res.status(500).send('Error al cargar los chats')
    }
}