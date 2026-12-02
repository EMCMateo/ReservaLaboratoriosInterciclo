const express = require('express');
const router = express.Router();
const reservasController = require('../controllers/reservas.controller');
const { verificarToken, permitirRoles } = require('../middlewares/auth.middleware');

// Catálogos y consultas auxiliares para formularios y notificaciones
router.get('/asignaturas', verificarToken, permitirRoles('A', 'D', 'E'), reservasController.listarAsignaturas);
router.get(
  '/equipos-disponibles/:lab_codigo',
  verificarToken,
  permitirRoles('A', 'D', 'E'),
  reservasController.listarEquiposDisponibles
);
router.get('/notificaciones', verificarToken, permitirRoles('A', 'D', 'E'), reservasController.listarMisNotificaciones);

// Gestión de reservas
router.get('/', verificarToken, permitirRoles('A', 'D', 'E'), reservasController.listarReservas);
router.post('/', verificarToken, permitirRoles('D', 'E'), reservasController.crearReserva);
router.put('/:id/resolver', verificarToken, permitirRoles('A'), reservasController.resolverReserva);
router.put('/:id/cancelar', verificarToken, permitirRoles('A', 'D', 'E'), reservasController.cancelarReserva);

module.exports = router;