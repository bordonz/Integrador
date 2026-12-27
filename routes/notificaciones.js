import { Router } from "express";
import { Indice, MarcarLeida } from "../controller/notificaciones.js";

const router = Router();

router.get('/indice', Indice)

router.post('/leida', MarcarLeida)
export default router;