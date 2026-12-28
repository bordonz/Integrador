import { Router } from 'express';
import { Imagen } from '../model/Imagen.js'
import { subirComentario, subirPublicacion, editarPublicacion } from '../controller/publicacion.js';
import { chatsIndice, Enviar, MostrarMensajeria } from '../controller/mensajeria.js';

const router = Router();

//router.get('/gallery', mostrarPublicacion)

router.get('/Subir', (req, res) => {
    res.render('publicacion/crearPublicacion')
})

router.get('/MostrarMensajeria/:id_usuario/:autor', MostrarMensajeria)

router.get('/chat/:id_usuario/:autor', MostrarMensajeria);

router.get('/chatsIndice', chatsIndice)

router.post('/Enviar', Enviar)
   
router.post('/crearPublicacion', subirPublicacion)

router.post('/editar/:id', editarPublicacion)

router.post('/crearComentario/:idImagen', subirComentario)

export default router;
