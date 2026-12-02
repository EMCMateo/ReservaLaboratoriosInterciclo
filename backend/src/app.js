const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const laboratoriosRoutes = require('./routes/laboratorios.routes');
const equiposRoutes = require('./routes/equipos.routes');
const horariosRoutes = require('./routes/horarios.routes');
const reservasRoutes = require('./routes/reservas.routes');
const incidenciasRoutes = require('./routes/incidencias.routes');
const notificacionesRoutes = require('./routes/notificaciones.routes');
const reportesRoutes = require('./routes/reportes.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    mensaje: 'API de Gestión de Reservas de Laboratorios operativa'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/laboratorios', laboratoriosRoutes);
app.use('/api/equipos', equiposRoutes);
app.use('/api/horarios', horariosRoutes);
app.use('/api/reservas', reservasRoutes);
app.use('/api/incidencias', incidenciasRoutes);
app.use('/api/notificaciones', notificacionesRoutes);
app.use('/api/reportes', reportesRoutes);

module.exports = app;