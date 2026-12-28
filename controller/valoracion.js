import { Imagen } from '../model/Imagen.js';
import { Valoracion } from "../model/Valoracion.js";
import { crearNotificacion } from './notificaciones.js';
import { Publicacion } from '../model/Publicacion.js';

export async function subirValoracion(req, res) {
    try {
        const valor = req.body.valor
        const idImagen = req.params.idImagen
        const idUsuario = req.session.usuario.id

        const imagen = await Imagen.findByPk(idImagen, {
            include: [{
                model: Publicacion,
                attributes: ['id_publicacion', 'id_usuario']
            }]
        })

        if (!imagen || !imagen.Publicacion) {
            return res.status(404).send('Imagen no encontrada');
        }

        await Valoracion.crearValoracion({valor, idImagen, idUsuario});

        const usuarioDuenio = imagen.Publicacion.id_usuario
        await crearNotificacion({
            id_usuario: usuarioDuenio,
            id_actor: idUsuario,
            tipo: 'valoracion',
            id_imagen: idImagen,
        })

        res.redirect('/galeria');
    }catch(error) {
        console.error(error)
        res.status(500).send('Error al crear la valoración');
    }
}