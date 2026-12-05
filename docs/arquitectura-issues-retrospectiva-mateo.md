## Justificación de la Arquitectura Elegida (Opción A: Backend Node.js/Express + SQLite y Frontend Angular)

Para el desarrollo del Sistema de Gestión de Reservas de Laboratorios se seleccionó la **Opción A (Backend ligero en Node.js + Express con persistencia en SQLite y Frontend en Angular)**. Esta decisión responde a cuatro criterios técnicos derivados de los requisitos funcionales y de seguridad del sistema:

1. **Seguridad, autenticación y control de acceso real en servidor:**
   En una arquitectura ejecutada únicamente en el navegador (Opción B), los hashes de contraseñas, la verificación de credenciales y las reglas de autorización por rol residen en el almacenamiento local del cliente (`IndexedDB` o memoria WebAssembly), quedando expuestos a inspección o alteración directa mediante las herramientas de desarrollo del navegador. Con **Node.js + Express**, la autenticación se resuelve en el servidor mediante `POST /api/auth/login` comparando contraseñas cifradas con `bcrypt`, emitiendo tokens firmados (`JWT`) y aplicando los middlewares `verificarToken` y `permitirRoles('A' | 'D' | 'E')` antes de ejecutar cualquier operación sobre los datos.

2. **Integridad referencial y control de concurrencia en reservas:**
   El modelo de datos exige integridad estricta entre 7 entidades principales (`LAB_USUARIOS`, `LAB_LABORATORIOS`, `LAB_EQUIPOS`, `LAB_FRANJAS_HORARIAS`, `LAB_BLOQUEOS`, `LAB_RESERVAS`, `LAB_INCIDENCIAS` y `LAB_NOTIFICACIONES`, además de catálogos de ubicaciones, tipos de equipo y asignaturas). SQLite en el servidor (`backend/src/config/database.js` con `PRAGMA foreign_keys = ON`) garantiza restricciones de clave foránea y serialización de escrituras, evitando condiciones de carrera como dos estudiantes reservando el mismo equipo en la misma franja o el solapamiento con una reserva completa de docente.

3. **Separación limpia en tres capas y ejecución centralizada de reglas de negocio:**
   * **Capa de Presentación (Frontend Angular con Standalone Components y Signals):** Gestiona las vistas diferenciadas por rol, consume la API REST mediante servicios tipados (`AuthService`, `HorariosService`, `ReservasService`, `LaboratoriosService`, `EquiposService`, `UsuariosService`, `ReportesService`), adjunta el token JWT mediante un interceptor HTTP y protege las rutas mediante `authGuard` y `roleGuard`.
   * **Capa de Controladores y Lógica de Negocio (Express):** Centraliza las validaciones de fechas pasadas, solapamientos horarios, disponibilidad efectiva de equipos operativos, generación de notificaciones internas y la transición automática de reservas aprobadas (`'A'`) a finalizadas (`'F'`) al concluir su horario según la zona horaria local (`America/Guayaquil`).
   * **Capa de Acceso a Datos (Repositorios SQLite):** Aísla las consultas SQL parametrizadas de la capa HTTP, facilitando el mantenimiento y las pruebas unitarias/integración.

4. **Portabilidad y despliegue local sin dependencias externas:**
   A diferencia de motores cliente-servidor pesados (PostgreSQL, MySQL u Oracle) que exigen instalación de servicios y configuración de puertos en cada máquina, SQLite persiste toda la base relacional en un único archivo local (`backend/laboratorios.sqlite`) reconstruible desde cero con el script `npm run db:init` (`database/schema.sql` + `database/seed.sql`), garantizando reproducibilidad inmediata en cualquier equipo.

---

## Tabla de Distribución del Trabajo (24 Issues)

El trabajo del proyecto se dividió equitativamente en **24 issues** registrados en GitHub Projects (8 asignados a Mateo Molina, 8 a Einar y 8 a Fernando), abarcando tanto persistencia/API como interfaz Angular en todos los integrantes:

| Issue | Título de la tarea | Responsable | Fecha de cierre |
| :--- | :--- | :--- | :--- |
| **#1** | Configurar estructura base del repositorio (Node.js + SQLite y Angular) | Mateo Molina | 2026-11-19 |
| **#2** | Diseñar Diagrama E-R y crear scripts `schema.sql` y `seed.sql` en SQLite | Einar | 2026-11-19 |
| **#3** | Crear prototipo navegable UX/UI y layout base responsive en Angular | Fernando | 2026-11-22 |
| **#4** | Implementar API de Login en Node.js con hash de contraseñas y middleware de roles | Mateo Molina | 2026-11-26 |
| **#5** | Implementar pantalla de Login, AuthGuard y rutas protegidas en Angular | Mateo Molina | 2026-11-26 |
| **#6** | Implementar API Node.js/SQLite para CRUD de usuarios (Docentes y Estudiantes) | Einar | 2026-11-26 |
| **#7** | Desarrollar vista Angular para CRUD de usuarios (Panel Administrador) | Einar | 2026-11-27 |
| **#8** | Implementar API Node.js/SQLite para CRUD de laboratorios | Einar | 2026-11-27 |
| **#9** | Implementar API Node.js/SQLite para CRUD de equipos | Einar | 2026-11-27 |
| **#10** | Desarrollar vistas Angular para CRUD de laboratorios y equipos (Admin) | Einar | 2026-11-27 |
| **#11** | Implementar API Node.js/SQLite de franjas horarias y bloqueos por laboratorio | Mateo Molina | 2026-11-29 |
| **#12** | Desarrollar vista Angular de horarios/bloqueos y calendario semanal por laboratorio | Mateo Molina | 2026-11-30 |
| **#13** | Implementar API Node.js/SQLite de reservas con validaciones y auto-finalización | Mateo Molina | 2026-12-01 |
| **#14** | Desarrollar vistas Angular de reservas (Docente, Estudiante y Admin) | Mateo Molina | 2026-12-01 |
| **#15** | Implementar API Node.js/SQLite de incidencias y bloqueo de equipos dañados | Fernando | 2026-12-01 |
| **#16** | Desarrollar vistas Angular de reporte y gestión de incidencias | Fernando | 2026-12-01 |
| **#17** | Implementar API Node.js/SQLite de notificaciones internas | Fernando | 2026-12-01 |
| **#18** | Desarrollar bandeja interna de notificaciones en Angular | Fernando | 2026-12-01 |
| **#19** | Implementar API Node.js/SQLite y panel Angular de reportes del Administrador | Fernando | 2026-12-02 |
| **#20** | Validar ejecución limpia desde cero y redactar `README.md` completo | Einar | 2026-12-03 |
| **#21** | Documentar guía de usuario (Docente y Estudiante) y evidencias UX/UI en informe | Fernando | 2026-12-05 |
| **#22** | Documentar arquitectura (Opción A), tabla de issues y retrospectiva de Mateo | Mateo Molina | 2026-12-05 |
| **#23** | Documentar proceso de desarrollo, guía Admin y retrospectiva de Einar | Einar | En curso (pendiente de cierre) |
| **#24** | Documentar retrospectiva de Fernando y consolidar video de exposición (10–12 min) | Fernando | En curso (pendiente de cierre) |

---

## Declaración de Uso de Inteligencia Artificial — Mateo Molina

* **Herramienta utilizada:** Asistente de Inteligencia Artificial (Google Gemini).
* **Finalidad del uso:** Apoyo técnico en la verificacion y correcion de código base para controladores y repositorios Express/SQLite, revisión de consultas SQL parametrizadas, diagnóstico de errores de integración y redacción de documentación técnica.
* **Incidencias y errores técnicos depurados durante el desarrollo:**
  1. **Compatibilidad de binarios nativos de `sqlite3` con Node.js** Al ejecutar la inicialización de la base de datos en entorno local con Node.js v26.13.0, el driver nativo de SQLite presentó errores de carga de módulo binario; se diagnosticó y resolvió ejecutando una reinstalación limpia de dependencias en `backend/`.
  2. **Desajuste de columnas en el script semilla (`SQLITE_ERROR: 5 values for 4 columns`):** En `database/seed.sql`, la sentencia `INSERT INTO LAB_USUARIOS` declaraba inicialmente 4 columnas (`usu_codigo, usu_usuario, usu_contraseña, usu_rol`) mientras los registros de prueba incluían un quinto valor para el estado activo (`1`); se corrigió agregando `usu_activo` en la definición de columnas del `INSERT`.
  3. **Error de resolución de módulo (`MODULE_NOT_FOUND`) tras sincronización de ramas:** Después de integrar cambios del equipo mediante `git pull`, el arranque del servidor falló porque `usuarios.controller.js` referenciaba el repositorio con un error tipográfico en el nombre del archivo (`usuarios.respositorry.js`); se identificó con `node server.js` y se normalizó la ruta del módulo.
  4. **Restricción de permisos (`403 Forbidden`) en consulta de laboratorios para Docentes y Estudiantes:** Al construir la vista de calendario semanal (`/main/calendario`), el desplegable de laboratorios quedaba vacío para los roles `'D'` y `'E'` porque `GET /api/laboratorios` estaba restringido exclusivamente al Administrador (`'A'`). Se solucionó creando el endpoint de lectura `GET /api/horarios/laboratorios` habilitado para `'A'`, `'D'` y `'E'` mediante `permitirRoles('A', 'D', 'E')`.
  5. **Cálculo de semanas ISO y desfase horario en auto-finalización:** Las diferencias entre UTC y la hora local de Ecuador (`America/Guayaquil`) generaban desfases al calcular el inicio de semana en el calendario y al evaluar si una reserva aprobada (`'A'`) debía pasar automáticamente a finalizada (`'F'`). Se corrigió implementando formateo explícito con `Intl.DateTimeFormat` en zona horaria `America/Guayaquil` y cálculo de fechas semanales en UTC puro (`Date.UTC`).
  6. **Control de artefactos locales en Git:** Se detectó que archivos generados localmente (`backend/laboratorios.sqlite`, `.env` y carpetas de dependencias) quedaban rastreados; se depuraron del historial y se aseguraron en `.gitignore`.
* **Validación y autoría:** Todas las funcionalidades desarrolladas fueron verificadas mediante pruebas funcionales en PowerShell (`Invoke-RestMethod`) y navegación manual por los tres roles (`admin`, `docente1`, `estudiante1`), manteniendo dominio completo sobre la arquitectura y el código para su explicación y modificación en vivo.

---

## Retrospectiva Individual — Mateo Molina

* **¿Qué hice?**
  Desarrollé e integré los 8 *issues* asignados a mi responsabilidad en el tablero Kanban: la arquitectura inicial del repositorio monorepo (`#1`), el sistema completo de autenticación con `bcrypt`, tokens JWT y *middleware* de autorización por rol en Express (`#4`), la pantalla de inicio de sesión, `AuthService`, interceptor HTTP y *guards* de rutas en Angular (`#5`), la API REST de franjas horarias, bloqueos y disponibilidad semanal (`#11`), las interfaces Angular de calendario semanal y gestión administrativa de horarios/bloqueos (`#12`), el motor de reservas con validaciones de solapamiento, capacidad, notificaciones internas y auto-finalización (`#13`), las vistas Angular de reservas para Docente, Estudiante y bandeja de aprobación del Administrador (`#14`), y la documentación técnica de arquitectura, distribución de *issues*, declaración de uso de IA y retrospectiva (`#22`).

* **¿Qué aprendí?**
  Aprendí a implementar reglas de negocio complejas con control de solapamiento temporal y concurrencia sobre SQLite utilizando consultas SQL parametrizadas y manejo preciso de zonas horarias (`America/Guayaquil`). En el frontend, consolidé el uso de *standalone components* y *signals* reactivos en Angular para gestionar estados de formularios y filtros sin sobrecarga de librerías externas. Además, adquirí experiencia práctica en trabajo colaborativo con GitHub Projects, resolviendo conflictos de integración entre ramas y asegurando la trazabilidad entre *issues* y *commits*.

* **¿Qué mejoraría?**
  Acordaría desde el inicio del proyecto una convención estricta de nombres de archivos, rutas y archivos JSON entre todos los integrantes para evitar errores de integración posteriores (como nombres de archivos con erratas o políticas de permisos cruzadas entre endpoints de distintos módulos), y añadiría una suite automatizada de pruebas de integración para ejecutarla antes de cada *push* a la rama `main`.