# Informe del proyecto: Reserva de Laboratorios Interciclo

**Fecha:** 5 de diciembre de 2026  
**Tecnologías:** Angular, Node.js, Express y SQLite  
**Equipo:** Mateo Molina, Einar y Fernando

## 1. Resumen

El proyecto implementa una aplicación para consultar la disponibilidad de laboratorios, reservar laboratorios completos o puestos individuales, administrar usuarios, laboratorios y equipos, y dar seguimiento a horarios, incidencias y notificaciones. El acceso se organiza en tres roles: Administrador (`A`), Docente (`D`) y Estudiante (`E`).

## 2. Proceso de desarrollo

El trabajo se organizó mediante issues numerados y commits asociados a las tareas. El desarrollo avanzó por etapas para integrar primero los cimientos y luego los flujos de cada perfil:

1. **Base del proyecto y datos (19–22 de noviembre):** se creó la estructura con frontend Angular y backend Node.js/SQLite, se diseñó el modelo entidad-relación y se prepararon `database/schema.sql` y `database/seed.sql`. También comenzó el prototipo UX/UI y el layout adaptable.
2. **Autenticación y control de acceso (26 de noviembre):** se implementaron el login con bcrypt y JWT, los guards de Angular y la autorización por rol en la API.
3. **Administración de catálogos (26–27 de noviembre):** se añadieron los CRUD de usuarios, laboratorios y equipos, conectando formularios y listados Angular con endpoints Express y consultas SQLite.
4. **Horarios y disponibilidad (29–30 de noviembre):** se implementaron franjas semanales, bloqueos, calendario y validaciones de disponibilidad.
5. **Reservas (1 de diciembre):** se desarrollaron los flujos distintos para docentes y estudiantes, la revisión administrativa, las notificaciones y el seguimiento del estado de las reservas.
6. **Incidencias, notificaciones y reportes (1–2 de diciembre):** se incorporaron los módulos de gestión y consulta correspondientes a los tres perfiles.
7. **Ejecución y documentación (3–5 de diciembre):** se documentó el inicio desde cero, se incorporaron fotografías de laboratorios y se prepararon las guías e informes del equipo.

En integración, el equipo mantuvo el esquema, los datos semilla y los contratos de la API en el mismo repositorio. Los archivos `package-lock.json` permiten instalar dependencias de forma reproducible; `npm run db:init` crea el esquema y carga los datos de demostración. Para el proceso de instalación y arranque paso a paso, véase el [README del proyecto](../README.md).

## 3. Justificación de arquitectura: Opción A

Se eligió la **Opción A: Angular como cliente y una API Node.js/Express con SQLite en el servidor**. La documentación del proyecto también contempla la Opción B, donde la lógica y la persistencia quedarían principalmente en el navegador.

La Opción A encaja mejor con los requisitos por estas razones:

- **Autenticación y autorización centralizadas:** el backend compara contraseñas con bcrypt, firma tokens JWT y verifica permisos en cada ruta. Angular también protege la navegación con guards, pero la autorización importante se valida en el servidor.
- **Reglas de negocio compartidas:** disponibilidad, solapamientos, capacidad, estados de equipos y aprobación de reservas se procesan en la API. Así las reglas no dependen solo de lo que muestre el navegador.
- **Datos relacionales:** SQLite permite claves foráneas entre usuarios, laboratorios, equipos, horarios, reservas e incidencias. Los repositorios encapsulan las consultas SQL parametrizadas y los controladores coordinan validaciones y respuestas HTTP.
- **Instalación sencilla para el alcance académico:** la base vive en un archivo local, se prepara con scripts versionados y no requiere desplegar un servicio separado de base de datos.
- **Separación de responsabilidades:** Angular presenta las páginas y consume servicios HTTP; Express expone endpoints y controla los flujos; SQLite persiste los datos.

La Opción B simplificaría el servidor, pero confiaría más reglas y almacenamiento al dispositivo del usuario. Eso dificulta imponer permisos consistentes y compartir un mismo conjunto de reservas entre usuarios. La solución actual está pensada para una instalación local o un grupo de tamaño moderado; si el sistema creciera en usuarios concurrentes o necesitara alta disponibilidad, habría que revisar el motor de base de datos y el despliegue.

## 4. Distribución del trabajo

Las fechas de cierre de los issues cerrados se reproducen de la documentación del equipo. Los issues 23 y 24 aún aparecen como pendientes de cierre en esa fuente; por eso no se les atribuye una fecha formal de cierre.

| Issue | Trabajo | Responsable | Fecha de cierre |
|---:|---|---|---|
| #1 | Estructura inicial Node.js, SQLite y Angular | Mateo Molina | 2026-11-19 |
| #2 | Diagrama E-R y scripts `schema.sql` / `seed.sql` | Einar | 2026-11-19 |
| #3 | Prototipo UX/UI y layout responsive | Fernando | 2026-11-22 |
| #4 | API de login, bcrypt y middleware de roles | Mateo Molina | 2026-11-26 |
| #5 | Login Angular, AuthService, interceptor y guards | Mateo Molina | 2026-11-26 |
| #6 | API CRUD de usuarios | Einar | 2026-11-26 |
| #7 | Vista Angular CRUD de usuarios | Einar | 2026-11-27 |
| #8 | API CRUD de laboratorios | Einar | 2026-11-27 |
| #9 | API CRUD de equipos | Einar | 2026-11-27 |
| #10 | Vistas Angular CRUD de laboratorios y equipos | Einar | 2026-11-27 |
| #11 | API de franjas horarias y bloqueos | Mateo Molina | 2026-11-29 |
| #12 | Calendario semanal y gestión de horarios | Mateo Molina | 2026-11-30 |
| #13 | API de reservas, validaciones y auto-finalización | Mateo Molina | 2026-12-01 |
| #14 | Vistas de reservas y aprobación administrativa | Mateo Molina | 2026-12-01 |
| #15 | API de incidencias | Fernando | 2026-12-01 |
| #16 | Vistas de gestión de incidencias | Fernando | 2026-12-01 |
| #17 | API de notificaciones | Fernando | 2026-12-01 |
| #18 | Bandeja de notificaciones Angular | Fernando | 2026-12-01 |
| #19 | API y panel de reportes | Fernando | 2026-12-02 |
| #20 | Inicio limpio y README | Einar | 2026-12-03 |
| #21 | Guía de usuario Docente/Estudiante y evidencias UX/UI | Fernando | 2026-12-05 |
| #22 | Arquitectura, tabla de issues y retrospectiva de Mateo | Mateo Molina | 2026-12-05 |
| #23 | Proceso de desarrollo, guía Administrador y retrospectiva de Einar | Einar | Pendiente de cierre al 2026-12-05 |
| #24 | Retrospectiva de Fernando y video de exposición | Fernando | Pendiente de cierre al 2026-12-05 |

## 5. Guía de usuario

### 5.1 Administrador

1. **Iniciar sesión:** abra `/login` e ingrese la cuenta administrativa. Al entrar, llegará a `/main`.
2. **Gestionar solicitudes:** abra **Gestión de reservas** (`/main/gestion-reservas`). Filtre por estado o laboratorio; seleccione **Revisar** para ver al solicitante, horario, laboratorio y asignatura. Apruebe o rechace la solicitud. Al rechazar, escriba el motivo que se mostrará al docente. Las reservas pendientes o aprobadas pueden cancelarse desde la tabla.
3. **Configurar horarios:** vaya a **Horarios** (`/main/horarios`), seleccione un laboratorio, agregue franjas indicando día y horas, o edite/elimine franjas. En el módulo de bloqueos registre fecha, horas, tipo (clase fija, mantenimiento o feriado) y motivo. Use el enlace al calendario para consultar la disponibilidad resultante.
4. **Administrar laboratorios:** en `/main/lab`, cree o edite nombre, ubicación, capacidad, software, foto y estado. Las fotos locales se guardan en `frontend/public/img/laboratorios/`; el campo de foto debe contener una ruta como `/img/laboratorios/redes.jpg`. Elimine laboratorios solo cuando no tengan registros dependientes.
5. **Administrar equipos:** en `/main/equipo`, registre el código, tipo, laboratorio y estado. Mantenga el estado actualizado para que los equipos dañados o en reparación no se ofrezcan como disponibles.
6. **Administrar usuarios:** abra `/main/docentes` o `/main/estudiantes` para crear, editar o desactivar las cuentas del tipo correspondiente. Verifique el rol y los datos antes de guardar.
7. **Consultar calendario:** en `/main/calendario`, elija laboratorio y semana. Revise franjas libres, ocupadas y bloqueadas. Desde aquí puede enlazar a la configuración de horarios.
8. **Atender incidencias:** abra `/main/incidencias`, filtre la lista y revise la descripción, prioridad, equipo y persona que reportó. Actualice o elimine registros según las acciones disponibles.
9. **Revisar avisos y métricas:** use `/main/notificaciones` para actualizar y filtrar avisos. En `/main/reportes` consulte totales y desgloses de reservas, incidencias y actividad por laboratorio.
10. **Cerrar sesión:** use el botón **Cerrar sesión** en la barra superior cuando termine.

### 5.2 Docente

1. Inicie sesión en `/login`; el panel principal es `/main`.
2. En **Disponibilidad** (`/main/calendario`), elija laboratorio y semana para revisar los horarios antes de solicitarlo.
3. En **Mis reservas** (`/main/reservas`), seleccione laboratorio, fecha, franja, asignatura y motivo; envíe la solicitud de laboratorio completo. La solicitud queda pendiente de revisión administrativa.
4. Consulte el resultado en el historial. Allí verá aprobaciones, rechazos y el mensaje administrativo. Cancele una reserva activa si ya no la necesita.
5. En **Incidencias** (`/main/incidencias`), registre el ID del equipo, prioridad y descripción del problema. En **Notificaciones** (`/main/notificaciones`), consulte los avisos sobre solicitudes e incidencias.

### 5.3 Estudiante

1. Inicie sesión en `/login`; el panel principal es `/main`.
2. Revise **Disponibilidad** (`/main/calendario`) para escoger laboratorio, fecha y franja.
3. En **Mis reservas** (`/main/reservas`), seleccione el puesto/equipo operativo disponible y confirme la reserva. El sistema verifica cupos y conflictos antes de registrarla.
4. Consulte el historial y cancele reservas activas si ya no las necesita.
5. Reporte fallas del puesto desde **Incidencias** y revise avisos en **Notificaciones**.

## 6. Declaración de uso de IA por integrante

Las herramientas de IA se utilizaron como apoyo de consulta y producción, no forman parte del software entregado. Los resultados requieren revisión por el integrante responsable. Las declaraciones se redactan con la información disponible en los README y en el historial de trabajo; cada integrante debe confirmar que la descripción representa fielmente su uso antes de entregar el informe.

### Mateo Molina

En la documentación del equipo, Mateo declara el uso de **Google Gemini** para verificar y corregir código de controladores y repositorios Express/SQLite, revisar consultas parametrizadas, depurar problemas de integración y apoyar la redacción técnica. La misma declaración indica que verificó las funcionalidades y mantuvo capacidad para explicar y modificar el código.

### Einar

Einar utilizó un LLM conversacional como apoyo para comprender la arquitectura y el flujo de Angular/Node.js, resolver dudas de implementación, revisar errores e integrar funcionalidades de usuarios, laboratorios y equipos. También recibió asistencia generativa para elaborar documentación y ejecutar una revisión de arranque limpio. La herramienta no se integra en la aplicación. El modelo o proveedor exacto no está registrado en los archivos del proyecto; Einar debe confirmar el nombre que corresponda.

### Fernando

La información disponible atribuye a Fernando el prototipo UX/UI y las funcionalidades de incidencias, notificaciones y reportes. No se encontró una declaración individual verificable que identifique las herramientas de IA empleadas por él. Para completar esta sección, Fernando debe agregar si utilizó un LLM, con qué finalidad y cómo revisó sus resultados; no se le atribuye un proveedor ni un uso concreto sin confirmación.

## 7. Retrospectiva individual — Einar

*Redacción preparada en primera persona a partir de los issues y commits atribuidos a Einar. Einar debe revisarla para confirmar que refleja su experiencia personal.*

### ¿Qué hice?

Participé en el modelo de datos y los scripts iniciales de SQLite (`#2`), implementé la API y la vista administrativa para gestionar usuarios (`#6` y `#7`), desarrollé los endpoints de laboratorios y equipos (`#8` y `#9`) y sus interfaces Angular (`#10`). También validé el arranque del proyecto desde una instalación limpia y preparé el README de instalación (`#20`). En este informe reuní el proceso, las instrucciones de uso del Administrador y esta retrospectiva (`#23`).

### ¿Qué aprendí?

Aprendí a conectar un esquema relacional SQLite con endpoints Express y servicios/formularios Angular, y a seguir el dato desde la interfaz hasta la consulta parametrizada. También practiqué la separación entre controlador, repositorio y vista, la validación de entradas y el manejo de permisos administrativos. La instalación limpia me ayudó a entender la importancia de documentar dependencias, variables de entorno, inicialización del esquema y datos semilla.

### ¿Qué mejoraría?

Definiría desde el inicio los contratos de datos y las convenciones de nombres entre frontend, API y base de datos. Añadiría pruebas automatizadas de CRUD y autorización por rol, y reservaría tiempo de integración después de cada módulo para detectar diferencias entre entorno local y una instalación nueva. También registraría con más detalle las decisiones técnicas y el uso de herramientas de IA durante cada issue para que las declaraciones individuales sean verificables.

## 8. Fuentes y alcance

Este informe consolida la documentación que se encontraba en [`arquitectura-issues-retrospectiva-mateo.md`](./arquitectura-issues-retrospectiva-mateo.md), [`guia-usuario-ux-ui.md`](./guia-usuario-ux-ui.md), el [README de instalación](../README.md), la configuración de rutas Angular y el historial de commits disponible en Git. Las fechas de issues reflejan la tabla documentada por el equipo; los issues 23 y 24 requieren que el equipo confirme su cierre en GitHub.
