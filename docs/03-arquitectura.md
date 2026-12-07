# BeautyCare — Arquitectura del Sistema

## 1. Visión general

```
┌─────────────────────┐        HTTP/JSON        ┌──────────────────────┐
│   FRONTEND (React)  │ ───────────────────────► │   BACKEND (Express)  │
│   Vite (5173+)       │ ◄─────────────────────── │   localhost:4000      │
│                       │                          │                       │
│  - Sitio cliente      │                          │  - API REST           │
│  - Panel admin        │                          │  - Reglas de negocio  │
└──────────────────────┘                          │  - Autenticación JWT  │
                                                    └──────────┬───────────┘
                                                               │
                                                               ▼
                                                    ┌──────────────────────┐
                                                    │  BASE DE DATOS        │
                                                    │  SQLite (archivo)     │
                                                    │  database.sqlite      │
                                                    └──────────────────────┘
```

El frontend nunca habla directo con la base de datos: siempre pasa por la API del backend, que es quien valida las reglas de negocio (por ejemplo, que no se agende una cita en un horario ya ocupado).
En desarrollo, el proxy del servidor Vite reenvía `/api` a Express en `http://localhost:4000`; esto evita depender del puerto alternativo asignado al frontend.

## 2. ¿Por qué esta arquitectura?

- **Separación cliente/servidor**: el frontend (lo visual) y el backend (la lógica y los datos) son proyectos independientes que se pueden desplegar y escalar por separado.
- **API REST**: un estándar simple y ampliamente soportado — cualquier futura app (por ejemplo, una app móvil real) podría consumir la misma API sin cambios en el backend.
- **SQLite en desarrollo**: cero configuración, el proyecto funciona apenas lo descargas. Migrar a PostgreSQL en producción implica cambiar unas pocas líneas en `backend/src/config/database.js`, no reescribir modelos ni controladores.
- **JWT para autenticación**: el admin inicia sesión una vez y recibe un "pase" (token) que demuestra quién es en cada petición siguiente, sin tener que reenviar su contraseña cada vez.

## 3. Estructura de carpetas

```
beautycare/
├── docs/                        Documentación del proyecto
│
├── backend/
│   ├── src/
│   │   ├── config/database.js   Conexión a la base de datos
│   │   ├── models/               Definición de las tablas (Sequelize)
│   │   ├── controllers/          Lógica de cada funcionalidad
│   │   ├── routes/               URLs de la API y a qué controlador llaman
│   │   ├── middleware/           Autenticación y límites de solicitudes
│   │   ├── services/              Limpieza de datos y regresión lineal
│   │   ├── seed.js               Datos de ejemplo (recrea las tablas)
│   │   └── server.js             Arranca el servidor Express
│   ├── test/                     Pruebas unitarias
│   └── .env                      Configuración local (no versionada)
│
└── frontend/
    └── src/
        ├── api/client.js         Conexión con el backend
        ├── context/AuthContext.jsx  Sesión del administrador
        ├── components/           Navbar, protección de rutas
        ├── pages/cliente/         Home, Reservar, Cancelar
        ├── pages/admin/           Login, Citas, Servicios, Profesionales, Reportes
        ├── styles/index.css       Diseño visual (colores, tipografía)
        └── App.jsx                Define las URLs (rutas) de la app
```

## 4. Flujo de una reserva (cliente)

1. El cliente entra a `/` y ve los servicios (`GET /api/servicios`).
2. Elige "Reservar" → entra a `/reservar` con el servicio preseleccionado.
3. Elige profesional (`GET /api/profesionales`).
4. Elige una fecha → el frontend pide las horas libres (`GET /api/citas/disponibilidad`), que el backend calcula cruzando el horario de trabajo del profesional con las citas ya existentes ese día.
5. Completa sus datos y confirma → `POST /api/citas`. El backend vuelve a verificar que el horario siga libre (por si alguien más lo tomó mientras tanto) antes de guardarlo.

## 5. Flujo del administrador

1. Inicia sesión en `/admin/login` → `POST /api/auth/login` devuelve un token.
2. Ese token se guarda en el navegador y se envía automáticamente en cada petición a rutas protegidas (interceptor en `frontend/src/api/client.js`).
3. Desde el panel puede: ver y filtrar citas, cambiar su estado, crear/editar/eliminar servicios y profesionales, y definir los horarios de cada profesional.

## 6. Reportes, tratamiento de datos y aprendizaje automático

- Los reportes usan únicamente citas en estado `completada` para representar ingresos realizados.
- `backend/src/services/mlDataService.js` normaliza valores numéricos, filtra fechas con formato esperado y agrupa las citas por mes.
- El endpoint `GET /api/reportes/predicciones` requiere autenticación y aplica regresión lineal sobre las series mensuales de citas e ingresos.
- El resultado incluye demanda estimada, ingresos estimados, tendencia y confianza.
- El modelo es explicable y opera sobre datos históricos agregados. No realiza diagnósticos ni garantiza resultados futuros.
