const reportesRepository = require('../repositories/reportes.repository');

const obtenerReportes = async (req, res) => {
  try {
    const [
      resumen,
      reservasPorEstado,
      incidenciasPorPrioridad,
      porLaboratorio
    ] = await Promise.all([
      reportesRepository.obtenerResumenGeneral(),
      reportesRepository.obtenerReservasPorEstado(),
      reportesRepository.obtenerIncidenciasPorPrioridad(),
      reportesRepository.obtenerActividadPorLaboratorio()
    ]);

    return res.status(200).json({
      ok: true,
      reporte: {
        resumen,
        reservasPorEstado,
        incidenciasPorPrioridad,
        porLaboratorio
      }
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al generar los reportes.'
    });
  }
};

module.exports = {
  obtenerReportes
};