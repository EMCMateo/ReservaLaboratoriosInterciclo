const express = require('express');
const router = express.Router();
const notificacionesController = require('../controllers/notificaciones.controller');
const { verificarToken, permitirRoles } = require('../middlewares/auth.middleware');

router.get(
  '/',
  verificarToken,
  permitirRoles('A', 'D', 'E'),
  notificacionesController.listarMisNotificaciones
);

router.get(
  '/:id',
  verificarToken,
  permitirRoles('A', 'D', 'E'),
  notificacionesController.obtenerNotificacionPorId
);

router.delete(
  '/:id',
  verificarToken,
  permitirRoles('A', 'D', 'E'),
  notificacionesController.eliminarNotificacion
);

module.exports = router;