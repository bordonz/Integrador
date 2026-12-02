import { Router } from 'express';
import { Imagen } from '../model/Imagen.js'
import { subirComentario, subirPublicacion, editarPublicacion } from '../controller/publicacion.js';

const router = Router();

//router.get('/gallery', mostrarPublicacion)

router.get('/Subir', (req, res) => {
    res.render('publicacion/crearPublicacion')
})

/* router.get('/editar', editarPublicacion) */
   
router.post('/crearPublicacion', subirPublicacion)

router.post('/editar/:id', editarPublicacion)

router.post('/crearComentario/:idImagen', subirComentario)

export default router;
