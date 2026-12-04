# Reserva de Laboratorios Interciclo

Aplicación web para administrar laboratorios y equipos, consultar disponibilidad semanal y gestionar reservas de docentes y estudiantes. Está compuesta por una API REST en Node.js/Express, una interfaz Angular y una base de datos SQLite.

## Requisitos

- Git
- Node.js 24.15 o posterior dentro de la línea 24
- npm 11

La validación de este proyecto se realizó con Node.js 24.22.3 y npm 11.19.1. Backend y frontend tienen archivos `package-lock.json`; se recomienda instalar con `npm ci`.

## Descargar el proyecto

```bash
git clone https://github.com/EMCMateo/ReservaLaboratoriosInterciclo.git
cd ReservaLaboratoriosInterciclo
```

## Preparar y ejecutar el backend

En una terminal, instala las dependencias y crea la configuración local:

```bash
cd backend
npm ci
cp .env.example .env
```

Abre `backend/.env` y establece `JWT_SECRET` con una clave aleatoria de al menos 32 caracteres. Puedes generar una en Linux o macOS con:

```bash
openssl rand -hex 32
```

Pega el resultado después de `JWT_SECRET=` en `.env`. Conserva `PORT=3000`. No compartas ni subas `.env` al repositorio; está ignorado por Git.

Inicializa la base de datos con el esquema y los datos de demostración:

```bash
npm run db:init
```

Este comando crea `backend/laboratorios.sqlite`, ejecuta `database/schema.sql` y carga `database/seed.sql`. **Solo debe usarse al preparar una base vacía:** `schema.sql` elimina y vuelve a crear las tablas, por lo que repetirlo borra los datos existentes.

Inicia la API:

```bash
npm run dev
```

La API queda disponible en `http://localhost:3000`. Para comprobar que responde, abre `http://localhost:3000/api/health`; debería devolver un JSON con `"ok": true`.

## Preparar y ejecutar el frontend

Deja el backend en ejecución. Abre otra terminal desde la carpeta raíz del repositorio:

```bash
cd frontend
npm ci
npm start
```

Abre `http://localhost:4200` en el navegador e inicia sesión con una de las cuentas de demostración. El frontend usa `http://localhost:3000/api` como dirección de la API en desarrollo.

## Cuentas de demostración

Las contraseñas se guardan como hashes bcrypt en la base de datos. Estas cuentas se insertan mediante `seed.sql` y sirven para desarrollo local:

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Administrador | `admin` | `Admin123!` |
| Docente | `docente1` | `Docente123!` |
| Estudiante | `estudiante1` | `Estudiante123!` |
| Estudiante | `estudiante2` | `Estudiante123!` |

No uses estas cuentas ni contraseñas de demostración en un entorno público.

## Fotos de laboratorios

Coloca las imágenes en `frontend/public/img/laboratorios/`. El campo `lab_foto_url` guarda la ruta que se mostrará desde el frontend. Por ejemplo, para el archivo `frontend/public/img/laboratorios/redes.jpg`, usa `/img/laboratorios/redes.jpg`.

La base semilla incluye estas rutas de ejemplo: `img/laboratorios/redes.jpg`, `img/laboratorios/software.jpg` e `img/laboratorios/electronica.jpg`. Agrega los archivos con esos nombres o cambia la ruta desde la administración de laboratorios. También se aceptan PNG, JPG/JPEG, WEBP y AVIF. Si falta una foto, la interfaz muestra `placeholder.svg`.

## Funcionalidades principales

- Autenticación con JWT y navegación protegida según el rol.
- CRUD administrativo de usuarios, laboratorios y equipos.
- Configuración de horarios y bloqueos.
- Consulta semanal de disponibilidad.
- Solicitudes de laboratorios completos para docentes y reservas de puestos para estudiantes.
- Gestión de incidencias, notificaciones y reportes.

## Rutas principales del frontend

| Ruta | Acceso |
| --- | --- |
| `/login` | Público |
| `/main` | Usuarios autenticados; muestra el inicio del panel |
| `/main/calendario` | Usuarios autenticados |
| `/main/reservas` | Docentes y estudiantes |
| `/main/gestion-reservas` | Administrador |
| `/main/horarios` | Administrador |
| `/main/docentes`, `/main/estudiantes` | Administrador |
| `/main/lab`, `/main/equipo` | Administrador |
| `/main/incidencias`, `/main/notificaciones` | Usuarios autenticados |
| `/main/reportes` | Administrador |

## Scripts disponibles

### Backend (`cd backend`)

- `npm run dev`: inicia la API con nodemon.
- `npm start`: inicia la API sin nodemon.
- `npm run db:init`: elimina y recrea el esquema y vuelve a cargar los datos semilla. Usar solo en una base vacía o desechable.
- `npm run db:migrate:usuarios`: ejecuta la migración de `usu_activo` para bases anteriores.

### Frontend (`cd frontend`)

- `npm start`: inicia Angular en modo desarrollo.
- `npm run build`: compila la aplicación.

## Solución de problemas

- **`JWT_SECRET debe estar definido y tener al menos 32 caracteres`**: revisa que `backend/.env` exista y contenga un `JWT_SECRET` de 32 caracteres o más.
- **`no such table: LAB_USUARIOS`**: inicializa la base vacía con `npm run db:init` desde `backend`.
- **No se encuentra nodemon**: instala dependencias desde `backend` con `npm ci`.
- **El frontend no conecta con la API**: confirma que el backend esté ejecutándose en el puerto 3000 y que `http://localhost:3000/api/health` responda.
- **El puerto 3000 o 4200 está ocupado**: detén el proceso que lo usa o configura otro puerto. Si cambias el puerto de la API, actualiza `apiUrl` en los archivos de `frontend/src/environments/`.

## Estructura del repositorio

```text
backend/     API Express, controladores, repositorios y configuración
database/    schema.sql y seed.sql
frontend/    Aplicación Angular y archivos estáticos públicos
```
