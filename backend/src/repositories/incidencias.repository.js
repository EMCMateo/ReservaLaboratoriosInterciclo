const db = require('../config/database');

const PRIORIDADES_VALIDAS = ['B', 'M', 'A'];

const listarIncidencias = ({ usuCodigo = null, esAdmin = false, prioridad = null, equId = null } = {}) => {
  return new Promise((resolve, reject) => {
    let sql = `
      SELECT
        i.inc_codigo,
        i.inc_descripcion,
        i.inc_prioridad,
        i.inc_creado_en,
        i.inc_actualizado_en,
        i.LAB_USUARIOS_usu_codigo,
        u.usu_usuario AS reportado_por,
        u.usu_rol AS reportado_rol,
        i.LAB_EQUIPOS_equ_id,
        e.equ_codigo,
        e.equ_estado,
        l.lab_codigo AS LAB_LABORATORIOS_lab_codigo,
        l.lab_nombre
      FROM LAB_INCIDENCIAS i
      INNER JOIN LAB_USUARIOS u ON i.LAB_USUARIOS_usu_codigo = u.usu_codigo
      INNER JOIN LAB_EQUIPOS e ON i.LAB_EQUIPOS_equ_id = e.equ_id
      INNER JOIN LAB_LABORATORIOS l ON e.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      WHERE 1 = 1
    `;
    const params = [];

    if (!esAdmin && usuCodigo) {
      sql += ' AND i.LAB_USUARIOS_usu_codigo = ?';
      params.push(usuCodigo);
    }

    if (prioridad && PRIORIDADES_VALIDAS.includes(prioridad)) {
      sql += ' AND i.inc_prioridad = ?';
      params.push(prioridad);
    }

    if (equId) {
      sql += ' AND i.LAB_EQUIPOS_equ_id = ?';
      params.push(equId);
    }

    sql += ' ORDER BY i.inc_codigo DESC';

    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const buscarPorId = (incCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        i.inc_codigo,
        i.inc_descripcion,
        i.inc_prioridad,
        i.inc_creado_en,
        i.inc_actualizado_en,
        i.LAB_USUARIOS_usu_codigo,
        u.usu_usuario AS reportado_por,
        i.LAB_EQUIPOS_equ_id,
        e.equ_codigo,
        e.equ_estado,
        l.lab_codigo AS LAB_LABORATORIOS_lab_codigo,
        l.lab_nombre
      FROM LAB_INCIDENCIAS i
      INNER JOIN LAB_USUARIOS u ON i.LAB_USUARIOS_usu_codigo = u.usu_codigo
      INNER JOIN LAB_EQUIPOS e ON i.LAB_EQUIPOS_equ_id = e.equ_id
      INNER JOIN LAB_LABORATORIOS l ON e.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      WHERE i.inc_codigo = ?
    `;

    db.get(sql, [incCodigo], (err, row) => {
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

const crearIncidencia = ({
  inc_descripcion,
  inc_prioridad,
  inc_creado_en,
  LAB_USUARIOS_usu_codigo,
  LAB_EQUIPOS_equ_id
}) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO LAB_INCIDENCIAS (
        inc_descripcion,
        inc_prioridad,
        inc_creado_en,
        inc_actualizado_en,
        LAB_USUARIOS_usu_codigo,
        LAB_EQUIPOS_equ_id
      ) VALUES (?, ?, ?, NULL, ?, ?)
    `;
    const params = [
      inc_descripcion,
      inc_prioridad,
      inc_creado_en,
      LAB_USUARIOS_usu_codigo,
      LAB_EQUIPOS_equ_id
    ];

    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this.lastID);
    });
  });
};

const actualizarIncidencia = (incCodigo, { inc_descripcion, inc_prioridad, inc_actualizado_en }) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE LAB_INCIDENCIAS
      SET inc_descripcion = ?,
          inc_prioridad = ?,
          inc_actualizado_en = ?
      WHERE inc_codigo = ?
    `;
    const params = [inc_descripcion, inc_prioridad, inc_actualizado_en, incCodigo];

    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this.changes || 0);
    });
  });
};

const eliminarIncidencia = (incCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM LAB_INCIDENCIAS WHERE inc_codigo = ?';
    db.run(sql, [incCodigo], function (err) {
      if (err) return reject(err);
      resolve(this.changes || 0);
    });
  });
};

const listarAdminsActivos = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT usu_codigo
      FROM LAB_USUARIOS
      WHERE usu_rol = 'A' AND usu_activo = 1
    `;
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const crearNotificacionIncidencia = ({ not_mensaje, not_creada_en, usu_codigo, inc_codigo }) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO LAB_NOTIFICACIONES (
        not_tipo,
        not_mensaje,
        not_creada_en,
        LAB_USUARIOS_usu_codigo,
        LAB_RESERVAS_res_codigo,
        LAB_INCIDENCIAS_inc_codigo
      ) VALUES ('I', ?, ?, ?, NULL, ?)
    `;
    db.run(sql, [not_mensaje, not_creada_en, usu_codigo, inc_codigo], function (err) {
      if (err) return reject(err);
      resolve(this.lastID);
    });
  });
};

module.exports = {
  PRIORIDADES_VALIDAS,
  listarIncidencias,
  buscarPorId,
  buscarEquipoPorId,
  crearIncidencia,
  actualizarIncidencia,
  eliminarIncidencia,
  listarAdminsActivos,
  crearNotificacionIncidencia
};