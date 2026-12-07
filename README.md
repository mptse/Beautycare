# BeautyCare 💅

Sistema de gestión de citas para un negocio de manicura y cuidado de la piel.
Incluye un sitio web para que los clientes reserven citas y un panel de administración
para gestionar servicios, profesionales, horarios y citas.

## Documentación

- [Manual de usuario](docs/04-manual-usuario.md): guía para clientes y administradores.
- [Instalación y operación](docs/05-instalacion-y-operacion.md): requisitos, ejecución, pruebas y solución de problemas.
- [Referencia de la API](docs/06-referencia-api.md): endpoints, autenticación, parámetros y ejemplos.
- [Requisitos](docs/01-requisitos.md), [modelo de datos](docs/02-modelo-datos.md) y [arquitectura](docs/03-arquitectura.md).
- [AGENTS.md](AGENTS.md): convenciones de trabajo para asistentes de programación.

## Requisitos previos

- **Node.js** versión `^20.19.0` o `>=22.12.0`. Descárgalo de https://nodejs.org si no lo tienes.
- Dos terminales abiertas (una para el backend, otra para el frontend). En VS Code puedes abrir una segunda con el ícono `+` en el panel de terminal.

## Instalación (primera vez)

### 1. Instalar dependencias

Abre una terminal en la raíz y ejecuta:

```
cd backend
npm install
cd ..\frontend
npm install
```

### 2. Cargar datos de demostración e iniciar el backend

En la primera terminal, regresa a la carpeta `backend`:

```
cd ..\backend
npm run seed
npm run dev
```

**Atención:** `npm run seed` recrea las tablas y borra los datos existentes. Úsalo solo para una instalación de demostración.

Debe quedar corriendo y mostrar:
```
✅ Conexión a la base de datos establecida.
🚀 Servidor corriendo en http://localhost:4000
```
Déjalo corriendo en esa terminal, no la cierres.

### 3. Iniciar el frontend (en una segunda terminal)

```
cd frontend
npm run dev
```

Debe mostrarte algo como:
```
➜  Local:   http://localhost:5173/
```

Abre esa dirección en tu navegador — ¡ahí está la página web funcionando! Si Vite muestra otro puerto, usa la URL que aparece en la terminal.

En desarrollo, el frontend reenvía las peticiones `/api` al backend mediante el proxy de Vite. Si el puerto 5173 está ocupado, usa el puerto alternativo que Vite muestre en la terminal.

## Cómo probar todo

### Como cliente
1. Entra a la dirección local indicada por Vite (habitualmente `http://localhost:5173`).
2. Verás los servicios disponibles. Dale clic a "Reservar" en cualquiera.
3. Sigue los 4 pasos: servicio → profesional → fecha y hora → tus datos.
4. Al confirmar, te mostrará el número de tu cita — guárdalo si quieres cancelarla después desde "Cancelar cita" en el menú.

### Como administrador
1. Entra a `<dirección-local-de-Vite>/admin/login`.
2. Usa las credenciales de prueba:
   - Email: `admin@beautycare.com`
   - Password: `admin123`
3. Desde ahí puedes ver todas las citas, cambiar su estado, y gestionar servicios y profesionales (incluyendo sus horarios de trabajo).

## Estructura del proyecto

```
beautycare/
├── docs/            → Documentación (requisitos, modelo de datos, arquitectura)
├── backend/         → API en Node.js + Express + Sequelize (SQLite)
└── frontend/        → Sitio web en React (cliente + panel admin)
```

## Pruebas y compilación

```
cd backend && npm test
cd ../frontend && npm run build
```

Consulta la [referencia API](docs/06-referencia-api.md) para el inventario completo de endpoints.

## Estado del proyecto
- [x] Documentación (requisitos, modelo de datos, arquitectura)
- [x] Backend: base de datos, modelos y API REST completa
- [x] Frontend cliente: catálogo, reserva paso a paso, cancelación
- [x] Frontend admin: login, gestión de citas/servicios/profesionales/horarios
- [x] Reportes de ingresos con exportación CSV e impresión
- [x] Tratamiento de datos y predicciones por regresión lineal
- [x] Imágenes específicas para cada categoría de servicio
- [x] Guía operativa para agentes en `AGENTS.md`

## Posibles mejoras futuras
- Notificaciones por correo o WhatsApp al reservar/cancelar
- Pagos en línea
- Migrar la base de datos a PostgreSQL para producción
- Subir el proyecto a un hosting real (backend en Render/Railway, frontend en Vercel/Netlify)
