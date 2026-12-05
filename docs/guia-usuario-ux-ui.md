# Guía de Usuario (Docente y Estudiante) y Evidencias UX/UI

## 1. Guía de Usuario — Rol Docente

El perfil **Docente** permite consultar la disponibilidad de los laboratorios, solicitar reservas de laboratorio completo para clases o prácticas, reportar incidencias técnicas en los equipos y dar seguimiento a sus solicitudes mediante notificaciones internas.

### 1.1 Inicio de sesión y navegación
1. Ingrese a la ruta `/login` e introduzca su usuario y contraseña institucionales (por ejemplo, usuario de prueba `docente1`).
2. Al autenticarse, el sistema redirige al panel principal (`/main`) e identifica la sesión en la barra superior con la etiqueta **Docente**.
3. En el menú lateral dispone de acceso directo a:
   * **Inicio (`/main`):** resumen general de la plataforma.
   * **Disponibilidad Semanal (`/main/calendario`):** consulta de franjas libres, reservadas y bloqueadas.
   * **Solicitudes y Reservas (`/main/reservas`):** creación y gestión de reservas de laboratorio completo.
   * **Incidencias (`/main/incidencias`):** registro y consulta de fallas en equipos.
   * **Notificaciones (`/main/notificaciones`):** bandeja de avisos del sistema.

### 1.2 Consulta de disponibilidad semanal
1. Acceda a **Disponibilidad Semanal** (`/main/calendario`).
2. Seleccione el laboratorio de interés para visualizar su cronograma semanal.
3. Verifique las franjas horarias diferenciadas por estado: **Libre**, **Reservada** o **Bloqueada** (por clases fijas, mantenimiento o feriados) antes de registrar una solicitud.

### 1.3 Solicitud de reserva de laboratorio completo
1. Ingrese a **Solicitudes y Reservas** (`/main/reservas`).
2. Complete el formulario de solicitud indicando:
   * **Laboratorio** requerido.
   * **Fecha** de la práctica (el sistema valida que no sea una fecha pasada).
   * **Hora de inicio y hora de fin** dentro del horario de atención del laboratorio.
   * **Asignatura** vinculada a la sesión.
   * **Motivo** o descripción de la actividad académica.
3. Envío y flujo de aprobación:
   * Al enviar, la reserva se registra en estado **Pendiente (`P`)** y genera una notificación automática para el Administrador.
   * Una vez revisada, el Administrador cambia su estado a **Aprobada (`A`)** o **Rechazada (`R`)** adjuntando un mensaje de respuesta visible en el historial del docente.
   * Cuando culmina el horario de una reserva aprobada, el sistema la actualiza a **Finalizada (`F`)**.

### 1.4 Historial y cancelación de reservas
1. En la sección de historial dentro de **Solicitudes y Reservas**, consulte el estado de todas sus solicitudes (`P`, `A`, `R`, `C`, `F`) y las observaciones del Administrador.
2. Si necesita liberar una reserva que aún no ha iniciado, seleccione la opción **Cancelar**; el estado pasará a **Cancelada (`C`)**.

### 1.5 Reporte de incidencias
1. Acceda a **Incidencias** (`/main/incidencias`).
2. En el formulario **Reportar incidencia**, ingrese el **ID del equipo**, seleccione la **Prioridad** (`Baja`, `Media` o `Alta`) y detalle la falla observada.
3. Al registrar el reporte, se notifica al Administrador y el equipo queda marcado según su estado técnico (un equipo **Dañado** o **En reparación** queda bloqueado para futuras reservas).
4. Desde la tabla inferior puede filtrar por prioridad o ID de equipo, así como editar o eliminar sus propios reportes.

### 1.6 Bandeja de notificaciones
1. Ingrese a **Notificaciones** (`/main/notificaciones`).
2. Utilice el filtro por tipo (**Incidencias (`I`)** o **Reservas / General (`N`)**) y el botón **Actualizar** para revisar las resoluciones de sus solicitudes y actualizaciones de incidencias.

---

## 2. Guía de Usuario — Rol Estudiante

El perfil **Estudiante** está orientado a la reserva individual de puestos o equipos dentro de laboratorios disponibles, además del reporte de fallas técnicas y el seguimiento de avisos internos.

### 2.1 Inicio de sesión y acceso al panel
1. Ingrese a `/login` con sus credenciales de estudiante (por ejemplo, usuario de prueba `estudiante1`).
2. La cabecera superior muestra la insignia **Estudiante** y el menú lateral habilita únicamente las vistas autorizadas para su rol (*Inicio*, *Disponibilidad Semanal*, *Solicitudes y Reservas*, *Incidencias* y *Notificaciones*), restringiendo las rutas administrativas.

### 2.2 Consulta de disponibilidad y reserva de equipo individual
1. Revise **Disponibilidad Semanal** (`/main/calendario`) para confirmar que el laboratorio no tenga bloqueos ni reservas completas de docente en la franja deseada.
2. Acceda a **Solicitudes y Reservas** (`/main/reservas`).
3. Seleccione el **laboratorio**, la **fecha** y la **franja horaria** (inicio y fin).
4. El sistema consulta los equipos disponibles en ese horario y muestra únicamente los puestos con estado **Operativo (`O`)** que no estén ocupados ni dañados.
5. Seleccione el equipo deseado y confirme la reserva:
   * Si existe cupo, no hay solapamiento horario y el laboratorio no está reservado por un docente, la reserva se confirma automáticamente en estado **Aprobada (`A`)**.

### 2.3 Consulta de historial y cancelación
1. En el listado de sus reservas puede verificar fecha, laboratorio, equipo asignado y estado (`A` Aprobada, `F` Finalizada, `C` Cancelada).
2. Puede cancelar cualquier reserva activa antes de su hora de inicio mediante el botón **Cancelar**.

### 2.4 Reporte de incidencias y notificaciones
1. Si detecta un fallo en su puesto de trabajo, regístrelo en **Incidencias** (`/main/incidencias`) indicando el ID del equipo, la prioridad y la descripción del problema.
2. Consulte en **Notificaciones** (`/main/notificaciones`) las confirmaciones y actualizaciones vinculadas a sus reservas e incidencias.

---

## 3. Evidencias y Justificación de Diseño UX/UI

### 3.1 Prototipo navegable
* **Herramienta utilizada:** Figma.
* **Enlace al prototipo navegable:** `https://www.figma.com/design/1igVIpgZgkATUd6hLHV6aY/Reserva-de-laboratorios-%E2%80%94-Prototipo-m%C3%B3vil-y-escritorio?node-id=0-1&t=bMXBS62zZfTiMKCy-1`
* **Flujos modelados:** Inicio de sesión con selección/validación de rol, consulta de calendario semanal, flujo de solicitud de reserva (Docente vs. Estudiante), aprobación administrativa, registro de incidencias, bandeja de notificaciones y panel de reportes.

### 3.2 Diferenciación visual clara entre roles
La interfaz establece una separación visual y funcional inmediata según el rol autenticado (`A`, `D`, `E`):
* **Indicador de rol persistente:** La barra superior (`MainLayout`) muestra el nombre del sistema (**LabReserva**) acompañado de una insignia delimitada con el rol activo (**Administrador**, **Docente** o **Estudiante**) y un subtítulo contextual de permisos.
* **Navegación contextual (Arquitectura de Información):** El menú lateral adapta dinámicamente las opciones visibles según el perfil y bloquea mediante `roleGuard` el acceso por URL a módulos exclusivos de administración (*Horarios y Bloqueos*, *Reportes Admin*, *Laboratorios*, *Equipos* y *Usuarios*).
* **Flujos diferenciados en reservas:** Mientras el **Docente** visualiza el formulario de reserva de laboratorio completo con selección de asignatura y estado pendiente de revisión, el **Estudiante** accede al selector de equipos operativos individuales con confirmación inmediata.

### 3.3 Diseño responsive (Escritorio y Móvil)
La aplicación está construida con hojas de estilo adaptables que garantizan legibilidad y operatividad en distintas resoluciones:
* **Rejillas fluidas (`CSS Grid`):** Los formularios, tarjetas de indicadores y paneles de desglose utilizan `grid-template-columns: repeat(auto-fit, minmax(...))`, reorganizando automáticamente las columnas en una sola columna vertical en pantallas móviles.
* **Tablas adaptables:** Los listados de reservas, incidencias y actividad por laboratorio están contenidos en contenedores con desplazamiento horizontal controlado (`overflow-x: auto`), evitando desbordamientos en dispositivos de pantalla estrecha.
* **Controles táctiles accesibles:** Los botones de acción, selectores y campos de formulario mantienen espaciado uniforme (`gap`) y áreas de clic amplias.

### 3.4 Principios de UX/UI aplicados
* **Visibilidad del estado del sistema:** Uso de alertas visuales diferenciadas por color para confirmaciones (verde) y errores de validación (rojo), así como etiquetas explícitas para estados de reserva (`P`, `A`, `R`, `C`, `F`) y prioridades de incidencia (`Alta`, `Media`, `Baja`).
* **Prevención de errores:** Validación previa en interfaz y API que impide seleccionar fechas pasadas, solapar horarios, reservar en franjas bloqueadas o elegir equipos en estado *Dañado* o *En reparación*.
* **Consistencia y estándares:** Estructura uniforme basada en tarjetas blancas con bordes sutiles, jerarquía tipográfica clara en encabezados y acciones ubicadas en posiciones predecibles en todas las vistas.

### 3.5 Anexo de evidencias gráficas (Capturas para adjuntar en el informe)
1. **Figura 1:** Prototipo navegable en Figma (vista general de flujos por rol).
2. **Figura 2:** Pantalla de inicio de sesión (`/login`) y validación de credenciales.
3. **Figura 3:** Panel de **Docente** — vista de calendario semanal y solicitud de laboratorio completo (`/main/reservas`).
4. **Figura 4:** Panel de **Estudiante** — selección de equipo disponible y reserva confirmada (`/main/reservas`).
5. **Figura 5:** Módulo de **Incidencias** (`/main/incidencias`) y **Notificaciones** (`/main/notificaciones`).
6. **Figura 6:** Vista **Responsive** (inspección móvil) demostrando la adaptación del menú, tarjetas y tablas.