const incidenciasRepository = require('../repositories/incidencias.repository');

const obtenerFechaHoy = () => new Date().toISOString().slice(0, 10);

const listarIncidencias = async (req, res) => {
  try {
    const esAdmin = req.usuario.usu_rol === 'A';
    const prioridad = req.query.prioridad ? String(req.query.prioridad).trim().toUpperCase() : null;
    const equId = req.query.equ_id ? Number(req.query.equ_id) : null;

    if (prioridad && !incidenciasRepository.PRIORIDADES_VALIDAS.includes(prioridad)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Prioridad inválida. Use B, M o A.'
      });
    }

    if (req.query.equ_id && (!Number.isInteger(equId) || equId <= 0)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Identificador de equipo inválido.'
      });
    }

    const incidencias = await incidenciasRepository.listarIncidencias({
      usuCodigo: req.usuario.usu_codigo,
      esAdmin,
      prioridad,
      equId
    });

    return res.status(200).json({
      ok: true,
      incidencias
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al consultar las incidencias.'
    });
  }
};

const obtenerIncidenciaPorId = async (req, res) => {
  try {
    const incCodigo = Number(req.params.id);
    if (!Number.isInteger(incCodigo) || incCodigo <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Identificador de incidencia inválido.'
      });
    }

    const incidencia = await incidenciasRepository.buscarPorId(incCodigo);
    if (!incidencia) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Incidencia no encontrada.'
      });
    }

    const esAdmin = req.usuario.usu_rol === 'A';
    const esAutor = incidencia.LAB_USUARIOS_usu_codigo === req.usuario.usu_codigo;
    if (!esAdmin && !esAutor) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tiene permisos para ver esta incidencia.'
      });
    }

    return res.status(200).json({
      ok: true,
      incidencia
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al obtener la incidencia.'
    });
  }
};

const crearIncidencia = async (req, res) => {
  try {
    const descripcion = (req.body.inc_descripcion || '').trim();
    const prioridad = (req.body.inc_prioridad || '').trim().toUpperCase();
    const equId = Number(req.body.LAB_EQUIPOS_equ_id);

    if (!descripcion || !incidenciasRepository.PRIORIDADES_VALIDAS.includes(prioridad) || !Number.isInteger(equId) || equId <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debe enviar inc_descripcion, inc_prioridad (B, M, A) y LAB_EQUIPOS_equ_id válidos.'
      });
    }

    const equipo = await incidenciasRepository.buscarEquipoPorId(equId);
    if (!equipo) {
      return res.status(404).json({
        ok: false,
        mensaje: 'El equipo indicado no existe.'
      });
    }

    const fechaHoy = obtenerFechaHoy();
    const incCodigo = await incidenciasRepository.crearIncidencia({
      inc_descripcion: descripcion,
      inc_prioridad: prioridad,
      inc_creado_en: fechaHoy,
      LAB_USUARIOS_usu_codigo: req.usuario.usu_codigo,
      LAB_EQUIPOS_equ_id: equId
    });

    const admins = await incidenciasRepository.listarAdminsActivos();
    const mensajeNotif = `Nueva incidencia reportada en el equipo ${equipo.equ_codigo}.`;
    await Promise.all(
      admins.map((admin) =>
        incidenciasRepository.crearNotificacionIncidencia({
          not_mensaje: mensajeNotif,
          not_creada_en: fechaHoy,
          usu_codigo: admin.usu_codigo,
          inc_codigo: incCodigo
        })
      )
    );

    const incidenciaCreada = await incidenciasRepository.buscarPorId(incCodigo);
    return res.status(201).json({
      ok: true,
      mensaje: 'Incidencia registrada correctamente.',
      incidencia: incidenciaCreada
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al registrar la incidencia.'
    });
  }
};

const actualizarIncidencia = async (req, res) => {
  try {
    const incCodigo = Number(req.params.id);
    if (!Number.isInteger(incCodigo) || incCodigo <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Identificador de incidencia inválido.'
      });
    }

    const actual = await incidenciasRepository.buscarPorId(incCodigo);
    if (!actual) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Incidencia no encontrada.'
      });
    }

    const esAdmin = req.usuario.usu_rol === 'A';
    const esAutor = actual.LAB_USUARIOS_usu_codigo === req.usuario.usu_codigo;
    if (!esAdmin && !esAutor) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tiene permisos para actualizar esta incidencia.'
      });
    }

    const descripcion = req.body.inc_descripcion !== undefined
      ? String(req.body.inc_descripcion).trim()
      : actual.inc_descripcion;
    const prioridad = req.body.inc_prioridad !== undefined
      ? String(req.body.inc_prioridad).trim().toUpperCase()
      : actual.inc_prioridad;

    if (!descripcion || !incidenciasRepository.PRIORIDADES_VALIDAS.includes(prioridad)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Datos inválidos para actualizar la incidencia.'
      });
    }

    await incidenciasRepository.actualizarIncidencia(incCodigo, {
      inc_descripcion: descripcion,
      inc_prioridad: prioridad,
      inc_actualizado_en: obtenerFechaHoy()
    });

    const actualizada = await incidenciasRepository.buscarPorId(incCodigo);
    return res.status(200).json({
      ok: true,
      mensaje: 'Incidencia actualizada correctamente.',
      incidencia: actualizada
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al actualizar la incidencia.'
    });
  }
};

const eliminarIncidencia = async (req, res) => {
  try {
    const incCodigo = Number(req.params.id);
    if (!Number.isInteger(incCodigo) || incCodigo <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Identificador de incidencia inválido.'
      });
    }

    const actual = await incidenciasRepository.buscarPorId(incCodigo);
    if (!actual) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Incidencia no encontrada.'
      });
    }

    const esAdmin = req.usuario.usu_rol === 'A';
    const esAutor = actual.LAB_USUARIOS_usu_codigo === req.usuario.usu_codigo;
    if (!esAdmin && !esAutor) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tiene permisos para eliminar esta incidencia.'
      });
    }

    await incidenciasRepository.eliminarIncidencia(incCodigo);
    return res.status(200).json({
      ok: true,
      mensaje: 'Incidencia eliminada correctamente.'
    });
  } catch (error) {
    if (error && error.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({
        ok: false,
        mensaje: 'No se puede eliminar la incidencia porque tiene notificaciones asociadas.'
      });
    }
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al eliminar la incidencia.'
    });
  }
};

module.exports = {
  listarIncidencias,
  obtenerIncidenciaPorId,
  crearIncidencia,
  actualizarIncidencia,
  eliminarIncidencia
};