const reservasRepository = require('../repositories/reservas.repository');

const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const ESTADOS_VALIDOS = ['P', 'A', 'R', 'C', 'F'];

const obtenerFechaHoraActualEcuador = () => {
  const ahora = new Date();
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Guayaquil',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(ahora);

  const map = Object.fromEntries(partes.map((p) => [p.type, p.value]));
  const hora = map.hour === '24' ? '00' : map.hour;

  return {
    fecha: `${map.year}-${map.month}-${map.day}`,
    hora: `${hora}:${map.minute}`
  };
};

const obtenerDiaSemanaIso = (fechaStr) => {
  const [anio, mes, dia] = fechaStr.split('-').map(Number);
  const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
  const day = fechaUtc.getUTCDay(); // 0 = domingo, 1 = lunes ... 6 = sábado
  return day === 0 ? 7 : day;
};

const ejecutarAutoFinalizacion = async () => {
  const { fecha, hora } = obtenerFechaHoraActualEcuador();
  return reservasRepository.autoFinalizarVencidas(fecha, hora);
};

//  CREAR RESERVA (DOCENTE 'D' / ESTUDIANTE 'E') 

const crearReserva = async (req, res) => {
  try {
    await ejecutarAutoFinalizacion();

    const { usu_codigo: usuCodigo, usu_rol: usuRol, usu_usuario: usuNombre } = req.usuario;
    if (usuRol !== 'D' && usuRol !== 'E') {
      return res.status(403).json({
        ok: false,
        mensaje: 'Solo los docentes y estudiantes pueden registrar reservas.'
      });
    }

    const labCodigo = Number(req.body.LAB_LABORATORIOS_lab_codigo);
    const fecha = (req.body.res_fecha || '').trim();
    const horaInicio = (req.body.res_hora_inicio || '').trim();
    const horaFin = (req.body.res_hora_fin || '').trim();
    const motivo = (req.body.res_motivo || '').trim();

    if (!labCodigo) {
      return res.status(400).json({ ok: false, mensaje: 'Debe seleccionar un laboratorio válido.' });
    }

    if (!REGEX_FECHA.test(fecha)) {
      return res.status(400).json({ ok: false, mensaje: 'Fecha inválida. Use el formato YYYY-MM-DD.' });
    }

    if (!REGEX_HORA.test(horaInicio) || !REGEX_HORA.test(horaFin) || horaInicio >= horaFin) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Horario inválido. Use formato HH:MM y asegure que hora_inicio < hora_fin.'
      });
    }

    // 1. Rechazo de fechas u horarios pasados
    const actual = obtenerFechaHoraActualEcuador();
    if (fecha < actual.fecha || (fecha === actual.fecha && horaInicio <= actual.hora)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se permiten reservas en fechas u horarios pasados.'
      });
    }

    // 2. Validar existencia y estado del laboratorio
    const lab = await reservasRepository.buscarLaboratorioPorId(labCodigo);
    if (!lab) {
      return res.status(404).json({ ok: false, mensaje: 'Laboratorio no encontrado.' });
    }
    if (lab.lab_estado !== 'D') {
      return res.status(409).json({
        ok: false,
        mensaje: 'El laboratorio se encuentra en mantenimiento y no admite reservas.'
      });
    }

    // 3. Validar que exista una franja horaria habilitada para ese día y horario
    const diaSemana = obtenerDiaSemanaIso(fecha);
    const dentroDeFranja = await reservasRepository.existeFranjaQueCubraHorario(
      labCodigo,
      diaSemana,
      horaInicio,
      horaFin
    );
    if (!dentroDeFranja) {
      return res.status(409).json({
        ok: false,
        mensaje: 'El horario solicitado está fuera de las franjas horarias habilitadas para este laboratorio.'
      });
    }

    // 4. Validar que no exista bloqueo administrativo en esa fecha/horario
    const bloqueo = await reservasRepository.buscarBloqueoSolapado(labCodigo, fecha, horaInicio, horaFin);
    if (bloqueo) {
      return res.status(409).json({
        ok: false,
        mensaje: `Franja no disponible por bloqueo registrado: ${bloqueo.blo_motivo}.`
      });
    }

    // 5. Evitar doble reserva del mismo usuario en la misma fecha y horario
    const usuarioOcupado = await reservasRepository.existeReservaUsuarioSolapada(
      usuCodigo,
      fecha,
      horaInicio,
      horaFin
    );
    if (usuarioOcupado) {
      return res.status(409).json({
        ok: false,
        mensaje: 'Ya tienes otra reserva activa o pendiente que se solapa con este horario.'
      });
    }

    const reservasSolapadas = await reservasRepository.listarReservasSolapadas(
      labCodigo,
      fecha,
      horaInicio,
      horaFin
    );

    //  FLUJO DOCENTE ('L' -> Estado 'P') 
    if (usuRol === 'D') {
      const asgCodigo = Number(req.body.LAB_ASIGNATURAS_asg_codigo);
      if (!asgCodigo) {
        return res.status(400).json({
          ok: false,
          mensaje: 'La solicitud de laboratorio completo requiere seleccionar una asignatura.'
        });
      }
      if (!motivo) {
        return res.status(400).json({
          ok: false,
          mensaje: 'Debe indicar el motivo o actividad académica de la reserva.'
        });
      }

      const asignatura = await reservasRepository.buscarAsignaturaPorId(asgCodigo);
      if (!asignatura) {
        return res.status(404).json({ ok: false, mensaje: 'La asignatura seleccionada no existe.' });
      }

      // No se puede reservar laboratorio completo si ya hay reservas aprobadas en ese horario
      const hayAprobadas = reservasSolapadas.some((r) => r.res_estado === 'A');
      if (hayAprobadas) {
        return res.status(409).json({
          ok: false,
          mensaje: 'Ya existen reservas aprobadas en ese laboratorio y horario.'
        });
      }

      const nuevaReserva = await reservasRepository.crearReserva({
        res_tipo: 'L',
        res_fecha: fecha,
        res_hora_inicio: horaInicio,
        res_hora_fin: horaFin,
        res_motivo: motivo,
        res_estado: 'P',
        res_creado_en: actual.fecha,
        LAB_USUARIOS_usu_codigo: usuCodigo,
        LAB_LABORATORIOS_lab_codigo: labCodigo,
        LAB_EQUIPOS_equ_id: null,
        LAB_ASIGNATURAS_asg_codigo: asgCodigo
      });

      // Notificar a administradores activos sobre la nueva solicitud pendiente
      const admins = await reservasRepository.listarAdministradoresActivos();
      await Promise.all(
        admins.map((admin) =>
          reservasRepository.crearNotificacion({
            not_tipo: 'N',
            not_mensaje: `Nueva solicitud de laboratorio completo (${lab.lab_nombre}) por ${usuNombre} para el ${fecha} (${horaInicio}-${horaFin}).`,
            not_creada_en: actual.fecha,
            LAB_USUARIOS_usu_codigo: admin.usu_codigo,
            LAB_RESERVAS_res_codigo: nuevaReserva.res_codigo
          })
        )
      );

      return res.status(201).json({
        ok: true,
        mensaje: 'Solicitud de laboratorio enviada en estado Pendiente para revisión del administrador.',
        reserva: nuevaReserva
      });
    }

    //  FLUJO ESTUDIANTE ('P' -> Estado 'A') 
    const equId = Number(req.body.LAB_EQUIPOS_equ_id);
    if (!equId) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debe seleccionar un equipo o puesto específico para reservar.'
      });
    }

    const equipo = await reservasRepository.buscarEquipoPorId(equId);
    if (!equipo || equipo.LAB_LABORATORIOS_lab_codigo !== labCodigo) {
      return res.status(404).json({
        ok: false,
        mensaje: 'El equipo seleccionado no existe o no pertenece al laboratorio indicado.'
      });
    }
    if (equipo.equ_estado !== 'O') {
      return res.status(409).json({
        ok: false,
        mensaje: 'El equipo seleccionado no está operativo (dañado o en reparación).'
      });
    }

    // Rechazar si existe reserva completa aprobada de docente en esa franja
    const hayLabCompletoAprobado = reservasSolapadas.some(
      (r) => r.res_tipo === 'L' && r.res_estado === 'A'
    );
    if (hayLabCompletoAprobado) {
      return res.status(409).json({
        ok: false,
        mensaje: 'El laboratorio completo está reservado por un docente en ese horario.'
      });
    }

    // Rechazar si el equipo específico ya está ocupado en ese horario
    const equipoOcupado = reservasSolapadas.some(
      (r) => r.LAB_EQUIPOS_equ_id === equId && (r.res_estado === 'A' || r.res_estado === 'P')
    );
    if (equipoOcupado) {
      return res.status(409).json({
        ok: false,
        mensaje: `El equipo #${equipo.equ_codigo} ya se encuentra reservado en ese horario.`
      });
    }

    // Verificar cupo/capacidad efectiva del laboratorio
    const equiposOperativos = await reservasRepository.contarEquiposOperativos(labCodigo);
    const capacidadEfectiva = equiposOperativos > 0 ? equiposOperativos : lab.lab_capacidad;
    const puestosOcupados = reservasSolapadas.filter(
      (r) => r.res_tipo === 'P' && r.res_estado === 'A'
    ).length;

    if (puestosOcupados >= capacidadEfectiva) {
      return res.status(409).json({
        ok: false,
        mensaje: 'No quedan cupos disponibles en el laboratorio para esa franja horaria.'
      });
    }

    const reservaConfirmada = await reservasRepository.crearReserva({
      res_tipo: 'P',
      res_fecha: fecha,
      res_hora_inicio: horaInicio,
      res_hora_fin: horaFin,
      res_motivo: motivo || 'Práctica individual en puesto',
      res_estado: 'A',
      res_creado_en: actual.fecha,
      LAB_USUARIOS_usu_codigo: usuCodigo,
      LAB_LABORATORIOS_lab_codigo: labCodigo,
      LAB_EQUIPOS_equ_id: equId,
      LAB_ASIGNATURAS_asg_codigo: null
    });

    return res.status(201).json({
      ok: true,
      mensaje: `Reserva de puesto confirmada automáticamente (Equipo #${equipo.equ_codigo}).`,
      reserva: reservaConfirmada
    });
  } catch (error) {
    console.error('Error al crear reserva:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al procesar la reserva.' });
  }
};

//  LISTAR RESERVAS 

const listarReservas = async (req, res) => {
  try {
    await ejecutarAutoFinalizacion();

    const { usu_codigo: usuCodigo, usu_rol: usuRol } = req.usuario;
    const estado = req.query.estado ? String(req.query.estado).toUpperCase() : null;
    const labCodigo = req.query.lab_codigo ? Number(req.query.lab_codigo) : null;
    const fecha = req.query.fecha ? String(req.query.fecha).trim() : null;

    if (estado && !ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({ ok: false, mensaje: 'Filtro de estado inválido.' });
    }

    const reservas = await reservasRepository.listarReservas({
      usuCodigo: usuRol === 'A' ? null : usuCodigo,
      estado,
      labCodigo,
      fecha
    });

    return res.status(200).json({ ok: true, reservas });
  } catch (error) {
    console.error('Error al listar reservas:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al obtener reservas.' });
  }
};

//  APROBAR O RECHAZAR SOLICITUD (ADMIN 'A') 

const resolverReserva = async (req, res) => {
  try {
    await ejecutarAutoFinalizacion();

    const resCodigo = Number(req.params.id);
    const accion = (req.body.res_estado || '').trim().toUpperCase();
    const mensajeAdmin = (req.body.res_mensaje_admin || '').trim();
    const adminCodigo = req.usuario.usu_codigo;

    if (accion !== 'A' && accion !== 'R') {
      return res.status(400).json({
        ok: false,
        mensaje: "Acción inválida. Use 'A' para aprobar o 'R' para rechazar."
      });
    }

    if (accion === 'R' && !mensajeAdmin) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debe ingresar un mensaje explicando el motivo del rechazo.'
      });
    }

    const reserva = await reservasRepository.buscarReservaPorId(resCodigo);
    if (!reserva) {
      return res.status(404).json({ ok: false, mensaje: 'Reserva no encontrada.' });
    }

    if (reserva.res_estado !== 'P') {
      return res.status(409).json({
        ok: false,
        mensaje: `Solo se pueden aprobar o rechazar reservas en estado Pendiente (estado actual: ${reserva.res_estado}).`
      });
    }

    const actual = obtenerFechaHoraActualEcuador();

    if (accion === 'A') {
      if (reserva.res_fecha < actual.fecha || (reserva.res_fecha === actual.fecha && reserva.res_hora_fin <= actual.hora)) {
        return res.status(409).json({
          ok: false,
          mensaje: 'No se puede aprobar una solicitud cuyo horario ya ha finalizado.'
        });
      }

      const bloqueo = await reservasRepository.buscarBloqueoSolapado(
        reserva.LAB_LABORATORIOS_lab_codigo,
        reserva.res_fecha,
        reserva.res_hora_inicio,
        reserva.res_hora_fin
      );
      if (bloqueo) {
        return res.status(409).json({
          ok: false,
          mensaje: `No se puede aprobar porque existe un bloqueo en ese horario (${bloqueo.blo_motivo}).`
        });
      }

      const solapadas = await reservasRepository.listarReservasSolapadas(
        reserva.LAB_LABORATORIOS_lab_codigo,
        reserva.res_fecha,
        reserva.res_hora_inicio,
        reserva.res_hora_fin,
        resCodigo
      );
      if (solapadas.some((r) => r.res_estado === 'A')) {
        return res.status(409).json({
          ok: false,
          mensaje: 'Conflicto de horario: ya existe otra reserva aprobada en esa franja.'
        });
      }
    }

    const textoRespuesta =
      mensajeAdmin || (accion === 'A' ? 'Solicitud aprobada por administración.' : 'Solicitud rechazada.');

    await reservasRepository.actualizarResolucionReserva(resCodigo, {
      res_estado: accion,
      res_mensaje_admin: textoRespuesta,
      admin_usu_codigo: adminCodigo
    });

    await reservasRepository.crearNotificacion({
      not_tipo: accion,
      not_mensaje:
        accion === 'A'
          ? `Tu solicitud de laboratorio (${reserva.lab_nombre}) para el ${reserva.res_fecha} (${reserva.res_hora_inicio}-${reserva.res_hora_fin}) fue aprobada. ${textoRespuesta}`
          : `Tu solicitud de laboratorio (${reserva.lab_nombre}) para el ${reserva.res_fecha} (${reserva.res_hora_inicio}-${reserva.res_hora_fin}) fue rechazada. Motivo: ${textoRespuesta}`,
      not_creada_en: actual.fecha,
      LAB_USUARIOS_usu_codigo: reserva.LAB_USUARIOS_usu_codigo,
      LAB_RESERVAS_res_codigo: resCodigo
    });

    return res.status(200).json({
      ok: true,
      mensaje: accion === 'A' ? 'Reserva aprobada y notificada.' : 'Reserva rechazada y notificada.'
    });
  } catch (error) {
    console.error('Error al resolver reserva:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al resolver la solicitud.' });
  }
};

//  CANCELAR RESERVA 

const cancelarReserva = async (req, res) => {
  try {
    await ejecutarAutoFinalizacion();

    const resCodigo = Number(req.params.id);
    const { usu_codigo: usuCodigo, usu_rol: usuRol } = req.usuario;

    const reserva = await reservasRepository.buscarReservaPorId(resCodigo);
    if (!reserva) {
      return res.status(404).json({ ok: false, mensaje: 'Reserva no encontrada.' });
    }

    if (usuRol !== 'A' && reserva.LAB_USUARIOS_usu_codigo !== usuCodigo) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tienes permisos para cancelar una reserva de otro usuario.'
      });
    }

    if (reserva.res_estado !== 'P' && reserva.res_estado !== 'A') {
      return res.status(409).json({
        ok: false,
        mensaje: `No se puede cancelar una reserva en estado ${reserva.res_estado}.`
      });
    }

    await reservasRepository.cancelarReserva(resCodigo);
    return res.status(200).json({ ok: true, mensaje: 'Reserva cancelada correctamente.' });
  } catch (error) {
    console.error('Error al cancelar reserva:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al cancelar la reserva.' });
  }
};

//  CATÁLOGOS Y NOTIFICACIONES 

const listarAsignaturas = async (req, res) => {
  try {
    const asignaturas = await reservasRepository.listarAsignaturas();
    return res.status(200).json({ ok: true, asignaturas });
  } catch (error) {
    console.error('Error al listar asignaturas:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al listar asignaturas.' });
  }
};

const listarEquiposDisponibles = async (req, res) => {
  try {
    await ejecutarAutoFinalizacion();

    const labCodigo = Number(req.params.lab_codigo);
    const fecha = (req.query.fecha || '').trim();
    const horaInicio = (req.query.hora_inicio || '').trim();
    const horaFin = (req.query.hora_fin || '').trim();

    if (!labCodigo || !REGEX_FECHA.test(fecha) || !REGEX_HORA.test(horaInicio) || !REGEX_HORA.test(horaFin)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debe indicar lab_codigo, fecha (YYYY-MM-DD), hora_inicio (HH:MM) y hora_fin (HH:MM).'
      });
    }

    const equipos = await reservasRepository.listarEquiposConDisponibilidad(
      labCodigo,
      fecha,
      horaInicio,
      horaFin
    );
    return res.status(200).json({ ok: true, equipos });
  } catch (error) {
    console.error('Error al consultar equipos disponibles:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al consultar equipos.' });
  }
};

const listarMisNotificaciones = async (req, res) => {
  try {
    const notificaciones = await reservasRepository.listarNotificacionesPorUsuario(req.usuario.usu_codigo);
    return res.status(200).json({ ok: true, notificaciones });
  } catch (error) {
    console.error('Error al listar notificaciones:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al obtener notificaciones.' });
  }
};

module.exports = {
  crearReserva,
  listarReservas,
  resolverReserva,
  cancelarReserva,
  listarAsignaturas,
  listarEquiposDisponibles,
  listarMisNotificaciones
};