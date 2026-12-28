import { Imagen } from '../model/Imagen.js';
import { Publicacion } from '../model/Publicacion.js';
import { Comentario } from '../model/Comentario.js';
import { Usuario } from '../model/Usuario.js';
import { Valoracion } from '../model/Valoracion.js';
import { Etiqueta } from '../model/Etiqueta.js';
import sequelize  from '../db/config.js';
import { tr } from 'zod/locales';
import { Copyright } from '../model/Copyright.js';
import { crearNotificacion } from './notificaciones.js';

export async function subirPublicacion(req, res) {
    try {
        //Crea y guarda la publicacion
        const pub = await Publicacion.crearPublicacion({
            estado: "Sin denuncias",
            titulo: req.body.titulo,
            descripcion: req.body.descripcion,
            id_usuario: req.session.usuario.id
        });

        const imagenes = req.body.imgs;
    
        for(const img of imagenes) {
            if (!img?.src) {
                console.warn('Imagen sin src:', img);
                continue;
            }
            const textBase64 = img.src;

            const arregloBase64 = textBase64.split(',');
            const imgBuffer = Buffer.from(arregloBase64[1], 'base64')

            const imagenCreada = {
                contenido: imgBuffer,
                nombre: img.name,
                id_publicacion: pub.id_publicacion,
                metadata: arregloBase64[0]
            };
            const nuevaImagen = await Imagen.crearImagen(imagenCreada);

            if(img.licencia === 'con_copyright') {
                const copy = {
                    id_imagen: nuevaImagen.id_imagen,
                    descripcion: img.marcaAgua?.trim() || null
                }
                await Copyright.crearCopyright(copy);
            }

        } 

        // Etiquetas
        const etiquetasRaw = req.body.etiquetas;
        const etiquetas = Array.isArray(etiquetasRaw) ? etiquetasRaw : (etiquetasRaw ? [etiquetasRaw] : []);

        if (etiquetas.length > 0) {
            for (const nombre of etiquetas) {
                if (nombre.trim() !== "") {
                    const [etiqueta] = await Etiqueta.findOrCreate({ where: { etiqueta: nombre } });
                    await pub.addEtiqueta(etiqueta);
                }
            }
        }
 
        res.redirect('publicacion/gallery')
    } catch (error) {
        console.error('Error detallado:', error);
        res.status(500).send('Error al crear la publicación');
    }
}

//TODO: TESTEAR LAS ETIQUETAS Y LUEGO ARREGLAR EL CSS
export async function editarPublicacion(req, res) {
    try {
        const usuarioId = req.session?.usuario?.id;
        if (!usuarioId) {
            return res.status(401).send('Sesión no iniciada');
        }

        const pub = await Publicacion.findByPk(req.params.id);
        
        if (!pub) {
            return res.status(404).send('Publicación no encontrada');
        }

        if (pub.id_usuario !== usuarioId) {
            return res.status(403).send('No tienes permiso para editar esta publicación');
        }

        await pub.update({
            titulo: req.body.titulo,
            descripcion: req.body.descripcion
        });

        const etiquetasRaw = req.body.etiquetas;
        const etiquetasTexto = Array.isArray(etiquetasRaw) ? etiquetasRaw.join(',') : (etiquetasRaw ?? '');

        const nombresEtiquetas = [...new Set(
            etiquetasTexto
                .split(',')
                .map(tag => tag.trim().toLowerCase())
                .filter(tag => tag.length > 0)
        )];

        const instanciasEtiquetas = [];
        for (const nombre of nombresEtiquetas) {
            const [etiqueta] = await Etiqueta.findOrCreate({ where: { etiqueta: nombre } });
            instanciasEtiquetas.push(etiqueta);
        }

        await pub.setEtiquetas(instanciasEtiquetas);
        res.redirect('/galeria')

    } catch(error) {
        console.error("Error al editar publicación:", error)
        res.status(500).send("Error al editar la publicación");
    }
}

export async function subirComentario(req, res) {
    try {
        const idImagen = req.params.idImagen
        const idUsuario = req.session.usuario.id
        
        const imagen = await Imagen.findByPk(idImagen, {
            include: [{
                model: Publicacion,
                attributes: ['id_publicacion', 'id_usuario']
            }]
        })

        if(!imagen || !imagen.Publicacion) {
            return res.status(404).send('Imagen no encontrada');
        }

        const com = await Comentario.subirComentario({
            descripcion: req.body.descripcion,
            estado: "Sin denuncias",
            id_imagen: idImagen,
            id_usuario: idUsuario
        });

        await crearNotificacion({
            id_usuario: imagen.Publicacion.id_usuario,
            id_actor: idUsuario,
            tipo: 'comentario',
            id_imagen: idImagen
        })
        res.redirect('/galeria');
    }catch(error) {
        console.error(error);
        res.status(500).send('Error al subir el comentario');
    }
}


