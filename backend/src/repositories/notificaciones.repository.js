const db = require('../config/database');

const TIPOS_VALIDOS = ['N', 'A', 'R', 'I'];

const listarPorUsuario = (usuCodigo, tipo = null) => {
  return new Promise((resolve, reject) => {
    let sql = `
      SELECT
        n.not_codigo,
        n.not_tipo,
        n.not_mensaje,
        n.not_creada_en,
        n.LAB_USUARIOS_usu_codigo,
        n.LAB_RESERVAS_res_codigo,
        n.LAB_INCIDENCIAS_inc_codigo
      FROM LAB_NOTIFICACIONES n
      WHERE n.LAB_USUARIOS_usu_codigo = ?
    `;
    const params = [usuCodigo];

    if (tipo && TIPOS_VALIDOS.includes(tipo)) {
      sql += ' AND n.not_tipo = ?';
      params.push(tipo);
    }

    sql += ' ORDER BY n.not_codigo DESC';

    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const buscarPorId = (notCodigo) => {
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
      WHERE not_codigo = ?
    `;

    db.get(sql, [notCodigo], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

const crearNotificacion = ({
  not_tipo,
  not_mensaje,
  LAB_USUARIOS_usu_codigo,
  LAB_RESERVAS_res_codigo = null,
  LAB_INCIDENCIAS_inc_codigo = null
}) => {
  return new Promise((resolve, reject) => {
    const fechaHoy = new Date().toISOString().slice(0, 10);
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
    const params = [
      not_tipo,
      not_mensaje,
      fechaHoy,
      LAB_USUARIOS_usu_codigo,
      LAB_RESERVAS_res_codigo,
      LAB_INCIDENCIAS_inc_codigo
    ];

    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({
        not_codigo: this.lastID,
        not_tipo,
        not_mensaje,
        not_creada_en: fechaHoy,
        LAB_USUARIOS_usu_codigo,
        LAB_RESERVAS_res_codigo,
        LAB_INCIDENCIAS_inc_codigo
      });
    });
  });
};

const eliminarPorId = (notCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM LAB_NOTIFICACIONES WHERE not_codigo = ?';
    db.run(sql, [notCodigo], function (err) {
      if (err) return reject(err);
      resolve(this.changes || 0);
    });
  });
};

module.exports = {
  TIPOS_VALIDOS,
  listarPorUsuario,
  buscarPorId,
  crearNotificacion,
  eliminarPorId
};