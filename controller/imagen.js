import { Imagen } from '../model/Imagen.js';
import { Publicacion } from '../model/Publicacion.js';
import { Comentario } from '../model/Comentario.js';
import { Usuario } from '../model/Usuario.js';
import { Valoracion } from '../model/Valoracion.js';
import { Etiqueta } from '../model/Etiqueta.js';
import sequelize  from '../db/config.js';
import { procesarPublicaciones } from '../helpers/procesarPubs.js';
import { Denuncia } from '../model/Denuncia.js';
import { Guardado } from '../model/Guardado.js';
import { Coleccion } from '../model/Coleccion.js';
import { Copyright } from '../model/Copyright.js';

export async function mostrarPublicacion(req, res) {
  try {
    const publicaciones = await Publicacion.findAll({
      include: [
        {
          model: Imagen,
          include: [
            { model: Copyright },
            {
              model: Comentario,
              include: [ Usuario ]
            }
          ]
        },
        {
          model: Etiqueta,
          as: 'Etiquetas',
          through: { attributes: [] }
        },
        {
          model: Usuario,
          attributes: ['id_usuario', 'firstName', 'lastName']
        },
        {
          model: Guardado, 
          include: [Usuario, Coleccion]
        }
      ]
    });
    const publicacionesProcesadas = await procesarPublicaciones(publicaciones);
    let colecciones = [];
    if (req.session.usuario) {
      colecciones = await Coleccion.findAll({
        where: { id_usuario: req.session.usuario.id },
        attributes: ['id_coleccion', 'nombre']
      });
    }
    res.render('publicacion/gallery', { publicaciones: publicacionesProcesadas, colecciones: colecciones });
  } catch (error) {
    console.log(error)
    res.status(500).send('Error al cargar la galería');
  }
}

export async function mostrarEditar(req, res) {
  try {
    const { id } = req.params;
    const publicaciones = await Publicacion.findByPk(id, {
      include: [
        {
          model: Imagen,
          include: [{
            model: Comentario,
            include: [ Usuario ]
          }]
        },
        {
          model: Etiqueta,
          as: 'Etiquetas',
          through: { attributes: [] }
        },
        {
          model: Usuario,
          attributes: ['id_usuario', 'firstName', 'lastName']
        },
        {
          model: Guardado, 
          include: [Usuario, Coleccion]
        }
      ]
    });

    if (!req.session.usuario || publicaciones.id_usuario !== req.session.usuario.id) {
      return res.status(403).send('Solo puedes editar tus publicaciónes');
    }

    const [publicacionProcesada] = await procesarPublicaciones([publicaciones]);
    let colecciones = [];
    if (req.session.usuario) {
      colecciones = await Coleccion.findAll({
        where: { id_usuario: req.session.usuario.id },
        attributes: ['id_coleccion', 'nombre']
      });
    }

    res.render('publicacion/editar', { publicacion: publicacionProcesada, colecciones: colecciones });
  } catch (error) {
    console.log(error)
    res.status(500).send('Error al cargar la vista editar');
  }
}

export async function cerrarComentarios(req, res) {
  try {
    const imagen = await Imagen.findByPk(req.params.idImagen);
    
    if (!imagen) return res.status(404).send('Imagen no encontrada');

    imagen.estado = Boolean(!imagen.estado);
    console.log('ESTADO DE LOS COMENTARIOS',imagen.estado)
    await imagen.save();

    res.redirect('/galeria')
  } catch (error) {
    console.error('[!] Error al alternar comentarios:', error);
    res.status(500).send('Error al actualizar estado de comentarios');
  }
}

export async function denunciarImagen(req, res) {
  try {
    const denuncia = {
      estado: "pendiente",
      titulo: req.body.valor,
      descripcion: req.body.descripcion,
      id_comentario: null,
      id_imagen: req.body.idImagen,
      id_usuario: req.session.usuario.id
    };
    
    await Denuncia.crearDenuncia(denuncia);
    res.redirect('/galeria');
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al registrar la denuncia");
  }
}
