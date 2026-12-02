const db = require('../config/database');

//  AUTO-FINALIZACIÓN 

const autoFinalizarVencidas = (fechaActual, horaActual) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE LAB_RESERVAS
      SET res_estado = 'F'
      WHERE res_estado = 'A'
        AND (
          res_fecha < ?
          OR (res_fecha = ? AND res_hora_fin <= ?)
        )
    `;
    db.run(sql, [fechaActual, fechaActual, horaActual], function (err) {
      if (err) return reject(err);
      resolve(this.changes || 0);
    });
  });
};

//  CONSULTAS DE VALIDACIÓN 

const buscarLaboratorioPorId = (labCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT lab_codigo, lab_nombre, lab_capacidad, lab_estado
      FROM LAB_LABORATORIOS
      WHERE lab_codigo = ?
    `;
    db.get(sql, [labCodigo], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

const buscarAsignaturaPorId = (asgCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `SELECT asg_codigo, asg_nombre FROM LAB_ASIGNATURAS WHERE asg_codigo = ?`;
    db.get(sql, [asgCodigo], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

const buscarEquipoPorId = (equId) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT equ_id, equ_codigo, equ_estado, LAB_LABORATORIOS_lab_codigo
      FROM LAB_EQUIPOS
      WHERE equ_id = ?
    `;
    db.get(sql, [equId], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

const contarEquiposOperativos = (labCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT COUNT(*) AS total
      FROM LAB_EQUIPOS
      WHERE LAB_LABORATORIOS_lab_codigo = ? AND equ_estado = 'O'
    `;
    db.get(sql, [labCodigo], (err, row) => {
      if (err) return reject(err);
      resolve(row ? row.total : 0);
    });
  });
};

const existeFranjaQueCubraHorario = (labCodigo, diaSemana, horaInicio, horaFin) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT fra_codigo
      FROM LAB_FRANJAS_HORARIAS
      WHERE LAB_LABORATORIOS_lab_codigo = ?
        AND fra_dia_semana = ?
        AND fra_hora_inicio <= ?
        AND fra_hora_fin >= ?
    `;
    db.get(sql, [labCodigo, diaSemana, horaInicio, horaFin], (err, row) => {
      if (err) return reject(err);
      resolve(!!row);
    });
  });
};

const buscarBloqueoSolapado = (labCodigo, fecha, horaInicio, horaFin) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT blo_codigo, blo_tipo, blo_motivo
      FROM LAB_BLOQUEOS
      WHERE LAB_LABORATORIOS_lab_codigo = ?
        AND blo_fecha = ?
        AND blo_hora_inicio < ?
        AND blo_hora_fin > ?
    `;
    db.get(sql, [labCodigo, fecha, horaFin, horaInicio], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

const listarReservasSolapadas = (labCodigo, fecha, horaInicio, horaFin, excluirResCodigo = null) => {
  return new Promise((resolve, reject) => {
    let sql = `
      SELECT 
        res_codigo,
        res_tipo,
        res_estado,
        LAB_USUARIOS_usu_codigo,
        LAB_EQUIPOS_equ_id
      FROM LAB_RESERVAS
      WHERE LAB_LABORATORIOS_lab_codigo = ?
        AND res_fecha = ?
        AND res_hora_inicio < ?
        AND res_hora_fin > ?
        AND res_estado IN ('P', 'A')
    `;
    const params = [labCodigo, fecha, horaFin, horaInicio];

    if (excluirResCodigo !== null) {
      sql += ` AND res_codigo != ?`;
      params.push(excluirResCodigo);
    }

    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const existeReservaUsuarioSolapada = (usuCodigo, fecha, horaInicio, horaFin) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT res_codigo
      FROM LAB_RESERVAS
      WHERE LAB_USUARIOS_usu_codigo = ?
        AND res_fecha = ?
        AND res_hora_inicio < ?
        AND res_hora_fin > ?
        AND res_estado IN ('P', 'A')
    `;
    db.get(sql, [usuCodigo, fecha, horaFin, horaInicio], (err, row) => {
      if (err) return reject(err);
      resolve(!!row);
    });
  });
};

//  CRUD RESERVAS 

const crearReserva = ({
  res_tipo,
  res_fecha,
  res_hora_inicio,
  res_hora_fin,
  res_motivo,
  res_estado,
  res_creado_en,
  LAB_USUARIOS_usu_codigo,
  LAB_LABORATORIOS_lab_codigo,
  LAB_EQUIPOS_equ_id,
  LAB_ASIGNATURAS_asg_codigo
}) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO LAB_RESERVAS (
        res_tipo,
        res_fecha,
        res_hora_inicio,
        res_hora_fin,
        res_motivo,
        res_estado,
        res_mensaje_admin,
        res_creado_en,
        LAB_USUARIOS_usu_codigo,
        LAB_LABORATORIOS_lab_codigo,
        LAB_EQUIPOS_equ_id,
        LAB_USUARIOS_usu_codigo2,
        LAB_ASIGNATURAS_asg_codigo
      ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, NULL, ?)
    `;
    db.run(
      sql,
      [
        res_tipo,
        res_fecha,
        res_hora_inicio,
        res_hora_fin,
        res_motivo,
        res_estado,
        res_creado_en,
        LAB_USUARIOS_usu_codigo,
        LAB_LABORATORIOS_lab_codigo,
        LAB_EQUIPOS_equ_id,
        LAB_ASIGNATURAS_asg_codigo
      ],
      function (err) {
        if (err) return reject(err);
        resolve({
          res_codigo: this.lastID,
          res_tipo,
          res_fecha,
          res_hora_inicio,
          res_hora_fin,
          res_motivo,
          res_estado,
          res_creado_en,
          LAB_USUARIOS_usu_codigo,
          LAB_LABORATORIOS_lab_codigo,
          LAB_EQUIPOS_equ_id,
          LAB_ASIGNATURAS_asg_codigo
        });
      }
    );
  });
};

const buscarReservaPorId = (resCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        r.*,
        u.usu_usuario AS solicitante,
        u.usu_rol AS solicitante_rol,
        l.lab_nombre,
        e.equ_codigo,
        a.asg_nombre
      FROM LAB_RESERVAS r
      INNER JOIN LAB_USUARIOS u ON r.LAB_USUARIOS_usu_codigo = u.usu_codigo
      INNER JOIN LAB_LABORATORIOS l ON r.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      LEFT JOIN LAB_EQUIPOS e ON r.LAB_EQUIPOS_equ_id = e.equ_id
      LEFT JOIN LAB_ASIGNATURAS a ON r.LAB_ASIGNATURAS_asg_codigo = a.asg_codigo
      WHERE r.res_codigo = ?
    `;
    db.get(sql, [resCodigo], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

const listarReservas = ({ usuCodigo = null, estado = null, labCodigo = null, fecha = null }) => {
  return new Promise((resolve, reject) => {
    let sql = `
      SELECT 
        r.res_codigo,
        r.res_tipo,
        r.res_fecha,
        r.res_hora_inicio,
        r.res_hora_fin,
        r.res_motivo,
        r.res_estado,
        r.res_mensaje_admin,
        r.res_creado_en,
        r.LAB_USUARIOS_usu_codigo,
        r.LAB_LABORATORIOS_lab_codigo,
        r.LAB_EQUIPOS_equ_id,
        r.LAB_USUARIOS_usu_codigo2,
        r.LAB_ASIGNATURAS_asg_codigo,
        u.usu_usuario AS solicitante,
        u.usu_rol AS solicitante_rol,
        adm.usu_usuario AS revisado_por,
        l.lab_nombre,
        e.equ_codigo,
        a.asg_nombre
      FROM LAB_RESERVAS r
      INNER JOIN LAB_USUARIOS u ON r.LAB_USUARIOS_usu_codigo = u.usu_codigo
      INNER JOIN LAB_LABORATORIOS l ON r.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      LEFT JOIN LAB_USUARIOS adm ON r.LAB_USUARIOS_usu_codigo2 = adm.usu_codigo
      LEFT JOIN LAB_EQUIPOS e ON r.LAB_EQUIPOS_equ_id = e.equ_id
      LEFT JOIN LAB_ASIGNATURAS a ON r.LAB_ASIGNATURAS_asg_codigo = a.asg_codigo
      WHERE 1 = 1
    `;
    const params = [];

    if (usuCodigo !== null) {
      sql += ` AND r.LAB_USUARIOS_usu_codigo = ?`;
      params.push(usuCodigo);
    }
    if (estado) {
      sql += ` AND r.res_estado = ?`;
      params.push(estado);
    }
    if (labCodigo) {
      sql += ` AND r.LAB_LABORATORIOS_lab_codigo = ?`;
      params.push(labCodigo);
    }
    if (fecha) {
      sql += ` AND r.res_fecha = ?`;
      params.push(fecha);
    }

    sql += ` ORDER BY r.res_fecha DESC, r.res_hora_inicio ASC, r.res_codigo DESC`;

    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const actualizarResolucionReserva = (resCodigo, { res_estado, res_mensaje_admin, admin_usu_codigo }) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE LAB_RESERVAS
      SET res_estado = ?,
          res_mensaje_admin = ?,
          LAB_USUARIOS_usu_codigo2 = ?
      WHERE res_codigo = ?
    `;
    db.run(sql, [res_estado, res_mensaje_admin, admin_usu_codigo, resCodigo], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

const cancelarReserva = (resCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE LAB_RESERVAS
      SET res_estado = 'C'
      WHERE res_codigo = ?
    `;
    db.run(sql, [resCodigo], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

//  NOTIFICACIONES Y CATÁLOGOS 

const listarAdministradoresActivos = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT usu_codigo, usu_usuario
      FROM LAB_USUARIOS
      WHERE usu_rol = 'A' AND usu_activo = 1
    `;
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const crearNotificacion = ({
  not_tipo,
  not_mensaje,
  not_creada_en,
  LAB_USUARIOS_usu_codigo,
  LAB_RESERVAS_res_codigo = null,
  LAB_INCIDENCIAS_inc_codigo = null
}) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO LAB_NOTIFICACIONES (
        not_tipo,
        not_mensaje,
        not_creada_en,
        LAB_USUARIOS_usu_codigo,
        LAB_RESERVAS_res_codigo,
        LAB_INCIDENCIAS_inc_codigo
      ) VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.run(
      sql,
      [
        not_tipo,
        not_mensaje,
        not_creada_en,
        LAB_USUARIOS_usu_codigo,
        LAB_RESERVAS_res_codigo,
        LAB_INCIDENCIAS_inc_codigo
      ],
      function (err) {
        if (err) return reject(err);
        resolve({ not_codigo: this.lastID });
      }
    );
  });
};

const listarNotificacionesPorUsuario = (usuCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        not_codigo,
        not_tipo,
        not_mensaje,
        not_creada_en,
        LAB_USUARIOS_usu_codigo,
        LAB_RESERVAS_res_codigo,
        LAB_INCIDENCIAS_inc_codigo
      FROM LAB_NOTIFICACIONES
      WHERE LAB_USUARIOS_usu_codigo = ?
      ORDER BY not_creada_en DESC, not_codigo DESC
    `;
    db.all(sql, [usuCodigo], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const listarAsignaturas = () => {
  return new Promise((resolve, reject) => {
    const sql = `SELECT asg_codigo, asg_nombre FROM LAB_ASIGNATURAS ORDER BY asg_nombre ASC`;
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const listarEquiposConDisponibilidad = (labCodigo, fecha, horaInicio, horaFin) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        e.equ_id,
        e.equ_codigo,
        e.equ_estado,
        t.tip_descripcion,
        CASE 
          WHEN e.equ_estado != 'O' THEN 0
          WHEN EXISTS (
            SELECT 1
            FROM LAB_RESERVAS r
            WHERE r.LAB_LABORATORIOS_lab_codigo = e.LAB_LABORATORIOS_lab_codigo
              AND r.res_fecha = ?
              AND r.res_hora_inicio < ?
              AND r.res_hora_fin > ?
              AND (
                (r.res_tipo = 'L' AND r.res_estado = 'A')
                OR (r.LAB_EQUIPOS_equ_id = e.equ_id AND r.res_estado IN ('P', 'A'))
              )
          ) THEN 0
          ELSE 1
        END AS disponible
      FROM LAB_EQUIPOS e
      INNER JOIN LAB_TIPOS_EQUIPO t ON e.LAB_TIPOS_EQUIPO_tip_codigo = t.tip_codigo
      WHERE e.LAB_LABORATORIOS_lab_codigo = ?
      ORDER BY e.equ_codigo ASC
    `;
    db.all(sql, [fecha, horaFin, horaInicio, labCodigo], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

module.exports = {
  autoFinalizarVencidas,
  buscarLaboratorioPorId,
  buscarAsignaturaPorId,
  buscarEquipoPorId,
  contarEquiposOperativos,
  existeFranjaQueCubraHorario,
  buscarBloqueoSolapado,
  listarReservasSolapadas,
  existeReservaUsuarioSolapada,
  crearReserva,
  buscarReservaPorId,
  listarReservas,
  actualizarResolucionReserva,
  cancelarReserva,
  listarAdministradoresActivos,
  crearNotificacion,
  listarNotificacionesPorUsuario,
  listarAsignaturas,
  listarEquiposConDisponibilidad
};