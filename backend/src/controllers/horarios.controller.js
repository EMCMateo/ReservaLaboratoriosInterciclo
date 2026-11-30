const horariosRepository = require('../repositories/horarios.repository');

const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const TIPOS_BLOQUEO_VALIDOS = ['C', 'M', 'F']; // C: clase fija; M: mantenimiento; F: feriado
const NOMBRES_DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const obtenerLunesDeSemana = (fechaStr) => {
  const [anio, mes, dia] = fechaStr.split('-').map(Number);
  const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
  const diaSemana = fechaUtc.getUTCDay(); // 0 = domingo, 1 = lunes ... 6 = sábado
  const diffALunes = diaSemana === 0 ? -6 : 1 - diaSemana;
  fechaUtc.setUTCDate(fechaUtc.getUTCDate() + diffALunes);
  return fechaUtc;
};

const formatearFechaUtc = (dateObj) => {
  return dateObj.toISOString().slice(0, 10);
};

//  FRANJAS HORARIAS 

const listarLaboratorios = async (req, res) => {
  try {
    const laboratorios = await horariosRepository.listarLaboratorios();
    return res.status(200).json({ ok: true, laboratorios });
  } catch (error) {
    console.error('Error al listar laboratorios:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al obtener los laboratorios.' });
  }
};

const listarFranjas = async (req, res) => {
  try {
    const labCodigo = Number(req.params.lab_codigo || req.query.lab_codigo);
    if (!labCodigo) {
      return res.status(400).json({ ok: false, mensaje: 'Debe indicar el código del laboratorio.' });
    }

    const lab = await horariosRepository.buscarLaboratorioPorId(labCodigo);
    if (!lab) {
      return res.status(404).json({ ok: false, mensaje: 'Laboratorio no encontrado.' });
    }

    const franjas = await horariosRepository.listarFranjasPorLaboratorio(labCodigo);
    return res.status(200).json({ ok: true, laboratorio: lab, franjas });
  } catch (error) {
    console.error('Error al listar franjas:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al obtener franjas horarias.' });
  }
};

const crearFranja = async (req, res) => {
  try {
    const labCodigo = Number(req.body.LAB_LABORATORIOS_lab_codigo);
    const diaSemana = Number(req.body.fra_dia_semana);
    const horaInicio = (req.body.fra_hora_inicio || '').trim();
    const horaFin = (req.body.fra_hora_fin || '').trim();

    if (!labCodigo || !Number.isInteger(diaSemana) || diaSemana < 1 || diaSemana > 7) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Laboratorio inválido o día de la semana fuera de rango (1 = Lunes a 7 = Domingo).'
      });
    }

    if (!REGEX_HORA.test(horaInicio) || !REGEX_HORA.test(horaFin) || horaInicio >= horaFin) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Horas inválidas. Use formato HH:MM y asegure que hora_inicio < hora_fin.'
      });
    }

    const lab = await horariosRepository.buscarLaboratorioPorId(labCodigo);
    if (!lab) {
      return res.status(404).json({ ok: false, mensaje: 'Laboratorio no encontrado.' });
    }

    const haySolapamiento = await horariosRepository.existeSolapamientoFranja(
      labCodigo,
      diaSemana,
      horaInicio,
      horaFin
    );

    if (haySolapamiento) {
      return res.status(409).json({
        ok: false,
        mensaje: 'La franja horaria se solapa con otra ya definida para ese día y laboratorio.'
      });
    }

    const nuevaFranja = await horariosRepository.crearFranja({
      fra_dia_semana: diaSemana,
      fra_hora_inicio: horaInicio,
      fra_hora_fin: horaFin,
      LAB_LABORATORIOS_lab_codigo: labCodigo
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'Franja horaria creada correctamente.',
      franja: nuevaFranja
    });
  } catch (error) {
    console.error('Error al crear franja:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al crear la franja horaria.' });
  }
};

const actualizarFranja = async (req, res) => {
  try {
    const fraCodigo = Number(req.params.id);
    const franjaExistente = await horariosRepository.buscarFranjaPorId(fraCodigo);

    if (!franjaExistente) {
      return res.status(404).json({ ok: false, mensaje: 'Franja horaria no encontrada.' });
    }

    const diaSemana = Number(req.body.fra_dia_semana ?? franjaExistente.fra_dia_semana);
    const horaInicio = (req.body.fra_hora_inicio ?? franjaExistente.fra_hora_inicio).trim();
    const horaFin = (req.body.fra_hora_fin ?? franjaExistente.fra_hora_fin).trim();

    if (!Number.isInteger(diaSemana) || diaSemana < 1 || diaSemana > 7) {
      return res.status(400).json({ ok: false, mensaje: 'Día de la semana inválido (1 a 7).' });
    }

    if (!REGEX_HORA.test(horaInicio) || !REGEX_HORA.test(horaFin) || horaInicio >= horaFin) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Horas inválidas. Use formato HH:MM y asegure que hora_inicio < hora_fin.'
      });
    }

    const haySolapamiento = await horariosRepository.existeSolapamientoFranja(
      franjaExistente.LAB_LABORATORIOS_lab_codigo,
      diaSemana,
      horaInicio,
      horaFin,
      fraCodigo
    );

    if (haySolapamiento) {
      return res.status(409).json({
        ok: false,
        mensaje: 'La franja actualizada se solapa con otra existente.'
      });
    }

    await horariosRepository.actualizarFranja(fraCodigo, {
      fra_dia_semana: diaSemana,
      fra_hora_inicio: horaInicio,
      fra_hora_fin: horaFin
    });

    return res.status(200).json({ ok: true, mensaje: 'Franja horaria actualizada.' });
  } catch (error) {
    console.error('Error al actualizar franja:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al actualizar franja horaria.' });
  }
};

const eliminarFranja = async (req, res) => {
  try {
    const fraCodigo = Number(req.params.id);
    const eliminada = await horariosRepository.eliminarFranja(fraCodigo);

    if (!eliminada) {
      return res.status(404).json({ ok: false, mensaje: 'Franja horaria no encontrada.' });
    }

    return res.status(200).json({ ok: true, mensaje: 'Franja horaria eliminada.' });
  } catch (error) {
    console.error('Error al eliminar franja:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al eliminar franja horaria.' });
  }
};

//  BLOQUEOS 

const listarBloqueos = async (req, res) => {
  try {
    const labCodigo = Number(req.params.lab_codigo || req.query.lab_codigo);
    if (!labCodigo) {
      return res.status(400).json({ ok: false, mensaje: 'Debe indicar el código del laboratorio.' });
    }

    const lab = await horariosRepository.buscarLaboratorioPorId(labCodigo);
    if (!lab) {
      return res.status(404).json({ ok: false, mensaje: 'Laboratorio no encontrado.' });
    }

    const bloqueos = await horariosRepository.listarBloqueosPorLaboratorio(labCodigo);
    return res.status(200).json({ ok: true, laboratorio: lab, bloqueos });
  } catch (error) {
    console.error('Error al listar bloqueos:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al obtener bloqueos.' });
  }
};

const crearBloqueo = async (req, res) => {
  try {
    const labCodigo = Number(req.body.LAB_LABORATORIOS_lab_codigo);
    const fecha = (req.body.blo_fecha || '').trim();
    const horaInicio = (req.body.blo_hora_inicio || '').trim();
    const horaFin = (req.body.blo_hora_fin || '').trim();
    const tipo = (req.body.blo_tipo || '').trim().toUpperCase();
    const motivo = (req.body.blo_motivo || '').trim();
    const usuCodigo = req.usuario.usu_codigo;

    if (!labCodigo || !motivo) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Laboratorio y motivo del bloqueo son obligatorios.'
      });
    }

    if (!REGEX_FECHA.test(fecha)) {
      return res.status(400).json({ ok: false, mensaje: 'Fecha inválida. Use formato YYYY-MM-DD.' });
    }

    if (!REGEX_HORA.test(horaInicio) || !REGEX_HORA.test(horaFin) || horaInicio >= horaFin) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Horas inválidas. Use formato HH:MM y asegure que hora_inicio < hora_fin.'
      });
    }

    if (!TIPOS_BLOQUEO_VALIDOS.includes(tipo)) {
      return res.status(400).json({
        ok: false,
        mensaje: "Tipo de bloqueo inválido. Use 'C' (clase fija), 'M' (mantenimiento) o 'F' (feriado)."
      });
    }

    const lab = await horariosRepository.buscarLaboratorioPorId(labCodigo);
    if (!lab) {
      return res.status(404).json({ ok: false, mensaje: 'Laboratorio no encontrado.' });
    }

    const haySolapamiento = await horariosRepository.existeSolapamientoBloqueo(
      labCodigo,
      fecha,
      horaInicio,
      horaFin
    );

    if (haySolapamiento) {
      return res.status(409).json({
        ok: false,
        mensaje: 'Ya existe un bloqueo registrado que se solapa en esa fecha y horario.'
      });
    }

    const nuevoBloqueo = await horariosRepository.crearBloqueo({
      blo_fecha: fecha,
      blo_hora_inicio: horaInicio,
      blo_hora_fin: horaFin,
      blo_tipo: tipo,
      blo_motivo: motivo,
      LAB_USUARIOS_usu_codigo: usuCodigo,
      LAB_LABORATORIOS_lab_codigo: labCodigo
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'Bloqueo registrado correctamente.',
      bloqueo: nuevoBloqueo
    });
  } catch (error) {
    console.error('Error al crear bloqueo:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al registrar bloqueo.' });
  }
};

const eliminarBloqueo = async (req, res) => {
  try {
    const bloCodigo = Number(req.params.id);
    const eliminado = await horariosRepository.eliminarBloqueo(bloCodigo);

    if (!eliminado) {
      return res.status(404).json({ ok: false, mensaje: 'Bloqueo no encontrado.' });
    }

    return res.status(200).json({ ok: true, mensaje: 'Bloqueo eliminado.' });
  } catch (error) {
    console.error('Error al eliminar bloqueo:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al eliminar bloqueo.' });
  }
};

//  DISPONIBILIDAD SEMANAL 

const obtenerDisponibilidadSemanal = async (req, res) => {
  try {
    const labCodigo = Number(req.params.lab_codigo);
    if (!labCodigo) {
      return res.status(400).json({ ok: false, mensaje: 'Código de laboratorio inválido.' });
    }

    const lab = await horariosRepository.buscarLaboratorioPorId(labCodigo);
    if (!lab) {
      return res.status(404).json({ ok: false, mensaje: 'Laboratorio no encontrado.' });
    }

    const fechaParam = (req.query.fecha || new Date().toISOString().slice(0, 10)).trim();
    if (!REGEX_FECHA.test(fechaParam)) {
      return res.status(400).json({ ok: false, mensaje: 'Fecha inválida. Use formato YYYY-MM-DD.' });
    }

    const lunesUtc = obtenerLunesDeSemana(fechaParam);
    const domingoUtc = new Date(lunesUtc);
    domingoUtc.setUTCDate(lunesUtc.getUTCDate() + 6);

    const semanaInicio = formatearFechaUtc(lunesUtc);
    const semanaFin = formatearFechaUtc(domingoUtc);

    const [franjas, bloqueos, reservas, equiposOperativos] = await Promise.all([
      horariosRepository.listarFranjasPorLaboratorio(labCodigo),
      horariosRepository.listarBloqueosEnRango(labCodigo, semanaInicio, semanaFin),
      horariosRepository.listarReservasActivasEnRango(labCodigo, semanaInicio, semanaFin),
      horariosRepository.contarEquiposOperativos(labCodigo)
    ]);

    const capacidadEfectiva = equiposOperativos > 0 ? equiposOperativos : lab.lab_capacidad;
    const calendario = [];

    for (let i = 0; i < 7; i++) {
      const fechaDiaUtc = new Date(lunesUtc);
      fechaDiaUtc.setUTCDate(lunesUtc.getUTCDate() + i);
      const fechaStr = formatearFechaUtc(fechaDiaUtc);
      const diaSemana = i + 1;

      const franjasDelDia = franjas
        .filter((f) => f.fra_dia_semana === diaSemana)
        .map((f) => {
          if (lab.lab_estado === 'M') {
            return {
              ...f,
              fecha: fechaStr,
              estado: 'BLOQUEADO',
              motivo: 'Laboratorio en mantenimiento',
              cupos_disponibles: 0,
              capacidad_total: capacidadEfectiva
            };
          }

          const bloqueoSolapado = bloqueos.find(
            (b) =>
              b.blo_fecha === fechaStr &&
              b.blo_hora_inicio < f.fra_hora_fin &&
              b.blo_hora_fin > f.fra_hora_inicio
          );

          if (bloqueoSolapado) {
            return {
              ...f,
              fecha: fechaStr,
              estado: 'BLOQUEADO',
              tipo_bloqueo: bloqueoSolapado.blo_tipo,
              motivo: bloqueoSolapado.blo_motivo,
              cupos_disponibles: 0,
              capacidad_total: capacidadEfectiva
            };
          }

          const reservasSolapadas = reservas.filter(
            (r) =>
              r.res_fecha === fechaStr &&
              r.res_hora_inicio < f.fra_hora_fin &&
              r.res_hora_fin > f.fra_hora_inicio
          );

          const reservaLabAprobada = reservasSolapadas.find(
            (r) => r.res_tipo === 'L' && r.res_estado === 'A'
          );
          if (reservaLabAprobada) {
            return {
              ...f,
              fecha: fechaStr,
              estado: 'RESERVADA',
              motivo: 'Laboratorio reservado completo',
              cupos_disponibles: 0,
              capacidad_total: capacidadEfectiva
            };
          }

          const reservaLabPendiente = reservasSolapadas.find(
            (r) => r.res_tipo === 'L' && r.res_estado === 'P'
          );
          if (reservaLabPendiente) {
            return {
              ...f,
              fecha: fechaStr,
              estado: 'PENDIENTE',
              motivo: 'Solicitud docente pendiente de aprobación',
              cupos_disponibles: 0,
              capacidad_total: capacidadEfectiva
            };
          }

          const puestosOcupados = reservasSolapadas.filter(
            (r) => r.res_tipo === 'P' && r.res_estado === 'A'
          ).length;

          const cuposDisponibles = Math.max(0, capacidadEfectiva - puestosOcupados);
          let estado = 'LIBRE';
          if (cuposDisponibles === 0) {
            estado = 'RESERVADA';
          } else if (puestosOcupados > 0) {
            estado = 'PARCIAL';
          }

          return {
            ...f,
            fecha: fechaStr,
            estado,
            motivo: null,
            puestos_ocupados: puestosOcupados,
            cupos_disponibles: cuposDisponibles,
            capacidad_total: capacidadEfectiva
          };
        });

      calendario.push({
        dia_semana: diaSemana,
        dia_nombre: NOMBRES_DIAS[diaSemana],
        fecha: fechaStr,
        franjas: franjasDelDia
      });
    }

    return res.status(200).json({
      ok: true,
      laboratorio: {
        ...lab,
        equipos_operativos: equiposOperativos,
        capacidad_efectiva: capacidadEfectiva
      },
      semana_inicio: semanaInicio,
      semana_fin: semanaFin,
      calendario
    });
  } catch (error) {
    console.error('Error al consultar disponibilidad semanal:', error.message);
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al calcular la disponibilidad semanal.'
    });
  }
};

module.exports = {
  listarFranjas,
  crearFranja,
  actualizarFranja,
  eliminarFranja,
  listarBloqueos,
  crearBloqueo,
  eliminarBloqueo,
  obtenerDisponibilidadSemanal,
  listarLaboratorios
};