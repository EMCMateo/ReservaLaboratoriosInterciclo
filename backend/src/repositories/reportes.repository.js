const db = require('../config/database');

const obtenerResumenGeneral = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        (SELECT COUNT(*) FROM LAB_LABORATORIOS) AS total_laboratorios,
        (SELECT COUNT(*) FROM LAB_EQUIPOS) AS total_equipos,
        (SELECT COUNT(*) FROM LAB_RESERVAS) AS total_reservas,
        (SELECT COUNT(*) FROM LAB_INCIDENCIAS) AS total_incidencias,
        (SELECT COUNT(*) FROM LAB_NOTIFICACIONES) AS total_notificaciones
    `;

    db.get(sql, [], (err, row) => {
      if (err) return reject(err);
      resolve(row || {});
    });
  });
};

const obtenerReservasPorEstado = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        res_estado,
        COUNT(*) AS cantidad
      FROM LAB_RESERVAS
      GROUP BY res_estado
      ORDER BY res_estado
    `;

    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const obtenerIncidenciasPorPrioridad = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        inc_prioridad,
        COUNT(*) AS cantidad
      FROM LAB_INCIDENCIAS
      GROUP BY inc_prioridad
      ORDER BY inc_prioridad
    `;

    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const obtenerActividadPorLaboratorio = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        l.lab_codigo,
        l.lab_nombre,
        l.lab_capacidad,
        COUNT(DISTINCT e.equ_id) AS total_equipos,
        COUNT(DISTINCT r.res_codigo) AS total_reservas,
        COUNT(DISTINCT i.inc_codigo) AS total_incidencias
      FROM LAB_LABORATORIOS l
      LEFT JOIN LAB_EQUIPOS e ON e.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      LEFT JOIN LAB_RESERVAS r ON r.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      LEFT JOIN LAB_INCIDENCIAS i ON i.LAB_EQUIPOS_equ_id = e.equ_id
      GROUP BY l.lab_codigo, l.lab_nombre, l.lab_capacidad
      ORDER BY l.lab_codigo ASC
    `;

    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

module.exports = {
  obtenerResumenGeneral,
  obtenerReservasPorEstado,
  obtenerIncidenciasPorPrioridad,
  obtenerActividadPorLaboratorio
};