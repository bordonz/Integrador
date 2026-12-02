import { Router } from "express";
import { mostrarGuardados, mostrarPorFiltros, crearColeccion, obtenerColecciones, guardarPub, eliminarGuardado } from "../controller/guardado.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get('/mostrar', mostrarGuardados)

router.get('/mostrarPorFiltros', mostrarPorFiltros)

router.get('/obtenerColecciones', obtenerColecciones)

router.post('/crearColeccion', authMiddleware, crearColeccion)

router.post('/guardarPub', authMiddleware, guardarPub)

router.post('/quitar', authMiddleware, eliminarGuardado)

export default router;