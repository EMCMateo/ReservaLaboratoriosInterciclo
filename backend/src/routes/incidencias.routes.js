const express = require('express');
const router = express.Router();
const incidenciasController = require('../controllers/incidencias.controller');
const { verificarToken, permitirRoles } = require('../middlewares/auth.middleware');

router.get('/', verificarToken, permitirRoles('A', 'D', 'E'), incidenciasController.listarIncidencias);
router.get('/:id', verificarToken, permitirRoles('A', 'D', 'E'), incidenciasController.obtenerIncidenciaPorId);
router.post('/', verificarToken, permitirRoles('A', 'D', 'E'), incidenciasController.crearIncidencia);
router.put('/:id', verificarToken, permitirRoles('A', 'D', 'E'), incidenciasController.actualizarIncidencia);
router.delete('/:id', verificarToken, permitirRoles('A', 'D', 'E'), incidenciasController.eliminarIncidencia);

module.exports = router;