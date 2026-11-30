const db = require('../config/database');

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

const listarLaboratorios = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        l.lab_codigo,
        l.lab_nombre,
        l.lab_capacidad,
        l.lab_software_usado,
        l.lab_foto_url,
        l.lab_estado,
        l.LAB_UBICACIONES_ubi_codigo,
        u.ubi_edificio,
        u.ubi_piso
      FROM LAB_LABORATORIOS l
      INNER JOIN LAB_UBICACIONES u ON l.LAB_UBICACIONES_ubi_codigo = u.ubi_codigo
      ORDER BY l.lab_codigo ASC
    `;
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

//  FRANJAS HORARIAS 

const listarFranjasPorLaboratorio = (labCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        f.fra_codigo,
        f.fra_dia_semana,
        f.fra_hora_inicio,
        f.fra_hora_fin,
        f.LAB_LABORATORIOS_lab_codigo,
        l.lab_nombre
      FROM LAB_FRANJAS_HORARIAS f
      INNER JOIN LAB_LABORATORIOS l ON f.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      WHERE f.LAB_LABORATORIOS_lab_codigo = ?
      ORDER BY f.fra_dia_semana ASC, f.fra_hora_inicio ASC
    `;
    db.all(sql, [labCodigo], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const existeSolapamientoFranja = (labCodigo, diaSemana, horaInicio, horaFin, excluirFraCodigo = null) => {
  return new Promise((resolve, reject) => {
    let sql = `
      SELECT fra_codigo
      FROM LAB_FRANJAS_HORARIAS
      WHERE LAB_LABORATORIOS_lab_codigo = ?
        AND fra_dia_semana = ?
        AND fra_hora_inicio < ?
        AND fra_hora_fin > ?
    `;
    const params = [labCodigo, diaSemana, horaFin, horaInicio];

    if (excluirFraCodigo !== null) {
      sql += ` AND fra_codigo != ?`;
      params.push(excluirFraCodigo);
    }

    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(!!row);
    });
  });
};

const crearFranja = ({ fra_dia_semana, fra_hora_inicio, fra_hora_fin, LAB_LABORATORIOS_lab_codigo }) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO LAB_FRANJAS_HORARIAS (
        fra_dia_semana,
        fra_hora_inicio,
        fra_hora_fin,
        LAB_LABORATORIOS_lab_codigo
      ) VALUES (?, ?, ?, ?)
    `;
    db.run(
      sql,
      [fra_dia_semana, fra_hora_inicio, fra_hora_fin, LAB_LABORATORIOS_lab_codigo],
      function (err) {
        if (err) return reject(err);
        resolve({
          fra_codigo: this.lastID,
          fra_dia_semana,
          fra_hora_inicio,
          fra_hora_fin,
          LAB_LABORATORIOS_lab_codigo
        });
      }
    );
  });
};

const buscarFranjaPorId = (fraCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM LAB_FRANJAS_HORARIAS WHERE fra_codigo = ?`;
    db.get(sql, [fraCodigo], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

const actualizarFranja = (fraCodigo, { fra_dia_semana, fra_hora_inicio, fra_hora_fin }) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE LAB_FRANJAS_HORARIAS
      SET fra_dia_semana = ?,
          fra_hora_inicio = ?,
          fra_hora_fin = ?
      WHERE fra_codigo = ?
    `;
    db.run(sql, [fra_dia_semana, fra_hora_inicio, fra_hora_fin, fraCodigo], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

const eliminarFranja = (fraCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `DELETE FROM LAB_FRANJAS_HORARIAS WHERE fra_codigo = ?`;
    db.run(sql, [fraCodigo], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

//  BLOQUEOS 

const listarBloqueosPorLaboratorio = (labCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        b.blo_codigo,
        b.blo_fecha,
        b.blo_hora_inicio,
        b.blo_hora_fin,
        b.blo_tipo,
        b.blo_motivo,
        b.LAB_USUARIOS_usu_codigo,
        b.LAB_LABORATORIOS_lab_codigo,
        u.usu_usuario AS creado_por,
        l.lab_nombre
      FROM LAB_BLOQUEOS b
      INNER JOIN LAB_USUARIOS u ON b.LAB_USUARIOS_usu_codigo = u.usu_codigo
      INNER JOIN LAB_LABORATORIOS l ON b.LAB_LABORATORIOS_lab_codigo = l.lab_codigo
      WHERE b.LAB_LABORATORIOS_lab_codigo = ?
      ORDER BY b.blo_fecha ASC, b.blo_hora_inicio ASC
    `;
    db.all(sql, [labCodigo], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const existeSolapamientoBloqueo = (labCodigo, fecha, horaInicio, horaFin) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT blo_codigo
      FROM LAB_BLOQUEOS
      WHERE LAB_LABORATORIOS_lab_codigo = ?
        AND blo_fecha = ?
        AND blo_hora_inicio < ?
        AND blo_hora_fin > ?
    `;
    db.get(sql, [labCodigo, fecha, horaFin, horaInicio], (err, row) => {
      if (err) return reject(err);
      resolve(!!row);
    });
  });
};

const crearBloqueo = ({
  blo_fecha,
  blo_hora_inicio,
  blo_hora_fin,
  blo_tipo,
  blo_motivo,
  LAB_USUARIOS_usu_codigo,
  LAB_LABORATORIOS_lab_codigo
}) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO LAB_BLOQUEOS (
        blo_fecha,
        blo_hora_inicio,
        blo_hora_fin,
        blo_tipo,
        blo_motivo,
        LAB_USUARIOS_usu_codigo,
        LAB_LABORATORIOS_lab_codigo
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.run(
      sql,
      [
        blo_fecha,
        blo_hora_inicio,
        blo_hora_fin,
        blo_tipo,
        blo_motivo,
        LAB_USUARIOS_usu_codigo,
        LAB_LABORATORIOS_lab_codigo
      ],
      function (err) {
        if (err) return reject(err);
        resolve({
          blo_codigo: this.lastID,
          blo_fecha,
          blo_hora_inicio,
          blo_hora_fin,
          blo_tipo,
          blo_motivo,
          LAB_USUARIOS_usu_codigo,
          LAB_LABORATORIOS_lab_codigo
        });
      }
    );
  });
};

const eliminarBloqueo = (bloCodigo) => {
  return new Promise((resolve, reject) => {
    const sql = `DELETE FROM LAB_BLOQUEOS WHERE blo_codigo = ?`;
    db.run(sql, [bloCodigo], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

//  CONSULTAS PARA DISPONIBILIDAD SEMANAL 

const listarBloqueosEnRango = (labCodigo, fechaInicio, fechaFin) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT blo_codigo, blo_fecha, blo_hora_inicio, blo_hora_fin, blo_tipo, blo_motivo
      FROM LAB_BLOQUEOS
      WHERE LAB_LABORATORIOS_lab_codigo = ?
        AND blo_fecha BETWEEN ? AND ?
    `;
    db.all(sql, [labCodigo, fechaInicio, fechaFin], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

const listarReservasActivasEnRango = (labCodigo, fechaInicio, fechaFin) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        res_codigo,
        res_tipo,
        res_fecha,
        res_hora_inicio,
        res_hora_fin,
        res_estado,
        LAB_EQUIPOS_equ_id
      FROM LAB_RESERVAS
      WHERE LAB_LABORATORIOS_lab_codigo = ?
        AND res_fecha BETWEEN ? AND ?
        AND res_estado IN ('P', 'A')
    `;
    db.all(sql, [labCodigo, fechaInicio, fechaFin], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

module.exports = {
  buscarLaboratorioPorId,
  contarEquiposOperativos,
  listarFranjasPorLaboratorio,
  existeSolapamientoFranja,
  crearFranja,
  buscarFranjaPorId,
  actualizarFranja,
  eliminarFranja,
  listarBloqueosPorLaboratorio,
  existeSolapamientoBloqueo,
  crearBloqueo,
  eliminarBloqueo,
  listarBloqueosEnRango,
  listarReservasActivasEnRango,
  listarLaboratorios
};