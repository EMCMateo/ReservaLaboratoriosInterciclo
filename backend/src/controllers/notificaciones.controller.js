const notificacionesRepository = require('../repositories/notificaciones.repository');

const listarMisNotificaciones = async (req, res) => {
  try {
    const usuCodigo = req.usuario.usu_codigo;
    const tipo = req.query.tipo ? String(req.query.tipo).trim().toUpperCase() : null;

    if (tipo && !notificacionesRepository.TIPOS_VALIDOS.includes(tipo)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Tipo de notificación inválido. Use N, A, R o I.'
      });
    }

    const notificaciones = await notificacionesRepository.listarPorUsuario(usuCodigo, tipo);
    return res.status(200).json({
      ok: true,
      notificaciones
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al obtener las notificaciones.'
    });
  }
};

const obtenerNotificacionPorId = async (req, res) => {
  try {
    const notCodigo = Number(req.params.id);
    if (!Number.isInteger(notCodigo) || notCodigo <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Identificador de notificación inválido.'
      });
    }

    const notificacion = await notificacionesRepository.buscarPorId(notCodigo);
    if (!notificacion) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Notificación no encontrada.'
      });
    }

    const esDueno = notificacion.LAB_USUARIOS_usu_codigo === req.usuario.usu_codigo;
    const esAdmin = req.usuario.usu_rol === 'A';
    if (!esDueno && !esAdmin) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tiene permisos para ver esta notificación.'
      });
    }

    return res.status(200).json({
      ok: true,
      notificacion
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al consultar la notificación.'
    });
  }
};

const eliminarNotificacion = async (req, res) => {
  try {
    const notCodigo = Number(req.params.id);
    if (!Number.isInteger(notCodigo) || notCodigo <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Identificador de notificación inválido.'
      });
    }

    const notificacion = await notificacionesRepository.buscarPorId(notCodigo);
    if (!notificacion) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Notificación no encontrada.'
      });
    }

    const esDueno = notificacion.LAB_USUARIOS_usu_codigo === req.usuario.usu_codigo;
    const esAdmin = req.usuario.usu_rol === 'A';
    if (!esDueno && !esAdmin) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tiene permisos para eliminar esta notificación.'
      });
    }

    await notificacionesRepository.eliminarPorId(notCodigo);
    return res.status(200).json({
      ok: true,
      mensaje: 'Notificación eliminada correctamente.'
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al eliminar la notificación.'
    });
  }
};

module.exports = {
  listarMisNotificaciones,
  obtenerNotificacionPorId,
  eliminarNotificacion
};