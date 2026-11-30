const express = require('express');
const router = express.Router();
const horariosController = require('../controllers/horarios.controller');
const { verificarToken, permitirRoles } = require('../middlewares/auth.middleware');

// Consulta de disponibilidad semanal por laboratorio

// Listado de laboratorios para consulta de disponibilidad
router.get(
  '/laboratorios',
  verificarToken,
  permitirRoles('A', 'D', 'E'),
  horariosController.listarLaboratorios
);

router.get(
  '/disponibilidad/:lab_codigo',
  verificarToken,
  permitirRoles('A', 'D', 'E'),
  horariosController.obtenerDisponibilidadSemanal
);

// Franjas horarias
router.get('/franjas', verificarToken, permitirRoles('A', 'D', 'E'), horariosController.listarFranjas);
router.get('/franjas/:lab_codigo', verificarToken, permitirRoles('A', 'D', 'E'), horariosController.listarFranjas);
router.post('/franjas', verificarToken, permitirRoles('A'), horariosController.crearFranja);
router.put('/franjas/:id', verificarToken, permitirRoles('A'), horariosController.actualizarFranja);
router.delete('/franjas/:id', verificarToken, permitirRoles('A'), horariosController.eliminarFranja);

// Bloqueos (clases fijas, mantenimiento, feriados)
router.get('/bloqueos', verificarToken, permitirRoles('A', 'D', 'E'), horariosController.listarBloqueos);
router.get('/bloqueos/:lab_codigo', verificarToken, permitirRoles('A', 'D', 'E'), horariosController.listarBloqueos);
router.post('/bloqueos', verificarToken, permitirRoles('A'), horariosController.crearBloqueo);
router.delete('/bloqueos/:id', verificarToken, permitirRoles('A'), horariosController.eliminarBloqueo);

module.exports = router;