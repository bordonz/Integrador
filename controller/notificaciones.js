import { Notificaciones } from "../model/Notificaciones.js"
import { Usuario } from "../model/Usuario.js"
import { Imagen } from "../model/Imagen.js"

export async function Indice(req, res) {
    const idUsuario = Number(req.session.usuario.id)

    if(!idUsuario) {
        return res.status(401).send('Sesion no iniciada')
    }

    const registros = await Notificaciones.findAll({
        where: {
            id_usuario: idUsuario
        },
        include: [
            {
            model: Usuario,
            attributes: ['id_usuario', 'firstName', 'lastName']
            },
            {
                model: Imagen,
                attributes: ['id_imagen', 'contenido'],
                required: false
            }
        ],
        order: [['createdAt', 'DESC']]
    })

    const notificaciones = registros.map((n) => {
            const notif = n.toJSON();
            const bytes = notif.Imagen?.contenido;

            notif.imgSrc = bytes
                ? `data:image/jpeg;base64,${Buffer.from(bytes).toString('base64')}`
                : null;
            notif.fecha = new Date(notif.createdAt).toLocaleDateString('es-AR', {
                timeZone: 'America/Argentina/Buenos_Aires'
            })
            return notif;
        });

    res.render('notificaciones/indice', { notificaciones })
}

export async function crearNotificacion({
    id_usuario,
    id_actor,
    tipo,
    id_imagen = null
}) {
    if (!id_usuario || !id_actor || Number(id_usuario) === Number(id_actor)) {
        return null;
    }

    const imagenId =
        id_imagen === null || id_imagen === undefined || id_imagen === ''
            ? null
            : Number(id_imagen);

    return await Notificaciones.create({
        id_usuario: Number(id_usuario),
        id_actor: Number(id_actor),
        tipo,
        id_imagen: Number.isNaN(imagenId) ? null : imagenId,
        leido: false
    });
}

export async function MarcarLeida(req, res) {
    try {
        const idNotificacion = req.body.id_notificacion
        const idUsuario = req.session.usuario.id

        const [actualizado] = await Notificaciones.update(
            { leido: true },
            {
                where: {
                    id_notificacion: idNotificacion,
                    id_usuario: idUsuario
                }
            }
        )
        if(actualizado === 0) {
            return res.status(404).send('Notificación no encontrada');
        }
        //return res.status(200).send()
        return res.redirect('/notificaciones/indice')
    } catch(error) {
        console.error(error)
        res.status(500).send('Error al marcar como leida la notificacion')
    }
}